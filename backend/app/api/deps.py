import time
import httpx
import jwt
import sentry_sdk
from jwt import PyJWKClient, InvalidTokenError
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.core.config import settings
from app.core.supabase import supabase as sb
from app.core import cache

security = HTTPBearer()

ALLOWED_ALGORITHMS = ["HS256", "RS256", "ES256"]
JWKS_CACHE_TTL = 3600  # 1 hour

_jwks_client: PyJWKClient | None = None
_jwks_client_created_at: float = 0


def _get_jwks_client() -> PyJWKClient:
    global _jwks_client, _jwks_client_created_at
    now = time.time()
    if _jwks_client is None or (now - _jwks_client_created_at) > JWKS_CACHE_TTL:
        url = f"{settings.SUPABASE_URL}/auth/v1/.well-known/jwks.json"
        _jwks_client = PyJWKClient(url)
        _jwks_client_created_at = now
    return _jwks_client


def _decode_token(token: str) -> dict:
    """Decode and verify a Supabase JWT. Enforces a fixed set of allowed algorithms."""
    header = jwt.get_unverified_header(token)
    alg = header.get("alg", "HS256")

    if alg not in ALLOWED_ALGORITHMS:
        raise InvalidTokenError(f"Unsupported algorithm: {alg}")

    if alg == "HS256":
        key = settings.SUPABASE_JWT_SECRET
    else:
        jwks_client = _get_jwks_client()
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        key = signing_key.key

    return jwt.decode(
        token,
        key,
        algorithms=ALLOWED_ALGORITHMS,
        audience="authenticated",
    )


def _get_user_role(user_id: str) -> str:
    """Fetch app role from profiles table (cached 5 min)."""
    cache_key = f"user_role:{user_id}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    profile = (
        sb.table("profiles").select("role").eq("id", user_id).maybe_single().execute()
    )
    role = "user"
    if profile and profile.data and profile.data.get("role"):
        role = profile.data["role"]
    cache.set(cache_key, role, ttl=300)
    return role


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    token = credentials.credentials
    try:
        payload = _decode_token(token)
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing subject",
            )

        app_role = _get_user_role(user_id)

        # Tag Sentry events with authenticated user info
        sentry_sdk.set_user({"id": user_id, "email": payload.get("email")})

        return {
            "id": user_id,
            "email": payload.get("email"),
            "role": app_role,
            "session_id": payload.get("session_id"),
        }
    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )


def verify_token(token: str) -> dict | None:
    """Verify a JWT token and return user dict. Used for SSE/WebSocket where headers aren't available."""
    try:
        payload = _decode_token(token)
        user_id: str | None = payload.get("sub")
        if user_id is None:
            return None

        app_role = _get_user_role(user_id)

        return {
            "id": user_id,
            "email": payload.get("email"),
            "role": app_role,
            "session_id": payload.get("session_id"),
        }
    except InvalidTokenError:
        return None


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return user


# Custom MFA disabled — using Supabase OTP instead
# async def require_mfa(user: dict = Depends(get_current_user)) -> dict:
#     """Ensure the user has completed MFA verification.
#     Admins bypass MFA. Regular users must have a valid MFA session in Redis."""
#     if user["role"] == "admin":
#         return user
#
#     from app.core.redis import redis_client
#
#     profile = (
#         sb.table("profiles")
#         .select("mfa_enabled")
#         .eq("id", user["id"])
#         .maybe_single()
#         .execute()
#     )
#     mfa_enabled = profile.data.get("mfa_enabled", True) if profile.data else True
#
#     if mfa_enabled:
#         session_id = user.get("session_id")
#         key = f"mfa_verified:{user['id']}:{session_id}" if session_id else f"mfa_verified:{user['id']}"
#         verified = await redis_client.get(key)
#         if verified != "1":
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail="MFA verification required",
#             )
#
#     return user
