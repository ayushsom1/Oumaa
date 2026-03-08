import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from app.api.deps import get_current_user, require_admin
from app.core.redis import redis_client
from app.core.config import settings
from app.core.supabase import supabase
from app.services.email_service import send_otp_email

router = APIRouter(prefix="/auth", tags=["auth"])

OTP_PREFIX = "mfa_otp:"
MFA_VERIFIED_PREFIX = "mfa_verified:"


def _otp_key(user_id: str) -> str:
    return f"{OTP_PREFIX}{user_id}"


def _verified_key(user_id: str, session_id: str | None = None) -> str:
    """MFA verification is scoped to the Supabase session.
    Each new login creates a new session_id, so old verifications don't carry over."""
    if session_id:
        return f"{MFA_VERIFIED_PREFIX}{user_id}:{session_id}"
    return f"{MFA_VERIFIED_PREFIX}{user_id}"


@router.post("/verify")
async def verify_token(user: dict = Depends(get_current_user)):
    return {"user_id": user["id"], "email": user["email"], "role": user["role"]}


@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)):
    # Include mfa_enabled status
    profile = (
        supabase.table("profiles")
        .select("mfa_enabled")
        .eq("id", user["id"])
        .maybe_single()
        .execute()
    )
    mfa_enabled = profile.data.get("mfa_enabled", False) if profile.data else False
    return {
        "user_id": user["id"],
        "email": user["email"],
        "role": user["role"],
        "mfa_enabled": mfa_enabled,
    }


# ── MFA Endpoints ──


@router.post("/mfa/send-otp")
async def send_mfa_otp(user: dict = Depends(get_current_user)):
    """Generate a 6-digit OTP, store in Redis, and send via email."""
    email = user["email"]
    if not email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No email found")

    # Generate 6-digit code
    otp_code = f"{secrets.randbelow(1000000):06d}"

    # Store in Redis with TTL
    await redis_client.setex(
        _otp_key(user["id"]),
        settings.MFA_OTP_TTL_SECONDS,
        otp_code,
    )

    # Send email
    sent = send_otp_email(email, otp_code)
    if not sent:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send verification email",
        )

    return {"status": "otp_sent"}


class VerifyOTPRequest(BaseModel):
    code: str


@router.post("/mfa/verify-otp")
async def verify_mfa_otp(body: VerifyOTPRequest, user: dict = Depends(get_current_user)):
    """Verify the 6-digit OTP code."""
    stored_otp = await redis_client.get(_otp_key(user["id"]))

    if not stored_otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Code expired. Please request a new one.",
        )

    if stored_otp != body.code.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid code. Please try again.",
        )

    # Delete the OTP so it can't be reused
    await redis_client.delete(_otp_key(user["id"]))

    # Mark session as MFA-verified (2 hour TTL, same as session)
    await redis_client.setex(
        _verified_key(user["id"], user.get("session_id")),
        settings.SESSION_TTL_HOURS * 3600,
        "1",
    )

    return {"status": "verified"}


@router.get("/mfa/status")
async def mfa_status(user: dict = Depends(get_current_user)):
    """Check if the current user has MFA enabled and if current session is verified.
    Admins bypass MFA entirely. Regular users always have MFA on."""
    # Admins bypass MFA
    if user["role"] == "admin":
        return {"mfa_enabled": False, "mfa_verified": True}

    profile = (
        supabase.table("profiles")
        .select("mfa_enabled")
        .eq("id", user["id"])
        .maybe_single()
        .execute()
    )
    mfa_enabled = profile.data.get("mfa_enabled", True) if profile.data else True

    # Check if current session is MFA verified (scoped to session_id)
    mfa_verified = False
    if mfa_enabled:
        verified = await redis_client.get(_verified_key(user["id"], user.get("session_id")))
        mfa_verified = verified == "1"

    return {
        "mfa_enabled": mfa_enabled,
        "mfa_verified": mfa_verified,
    }


class ToggleMFARequest(BaseModel):
    enabled: bool


class ToggleMFAForUserRequest(BaseModel):
    user_id: str
    enabled: bool


@router.post("/mfa/toggle")
async def toggle_mfa(body: ToggleMFARequest, user: dict = Depends(require_admin)):
    """Admin only: enable or disable MFA globally (for admin's own account)."""
    supabase.table("profiles").update(
        {"mfa_enabled": body.enabled}
    ).eq("id", user["id"]).execute()

    if not body.enabled:
        # Clean up any session-scoped verified keys for this user
        keys = await redis_client.keys(f"{MFA_VERIFIED_PREFIX}{user['id']}:*")
        if keys:
            await redis_client.delete(*keys)
        await redis_client.delete(_verified_key(user["id"]))

    return {"status": "updated", "mfa_enabled": body.enabled}


@router.post("/mfa/toggle-user")
async def toggle_mfa_for_user(body: ToggleMFAForUserRequest, user: dict = Depends(require_admin)):
    """Admin only: enable or disable MFA for a specific user."""
    supabase.table("profiles").update(
        {"mfa_enabled": body.enabled}
    ).eq("id", body.user_id).execute()

    if not body.enabled:
        keys = await redis_client.keys(f"{MFA_VERIFIED_PREFIX}{body.user_id}:*")
        if keys:
            await redis_client.delete(*keys)
        await redis_client.delete(_verified_key(body.user_id))

    return {"status": "updated", "user_id": body.user_id, "mfa_enabled": body.enabled}
