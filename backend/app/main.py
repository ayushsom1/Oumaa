import logging
import sentry_sdk
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.api import auth, rooms, subscriptions, knowledge

logger = logging.getLogger(__name__)

# ─── Sentry initialization ───────────────────────────────────────────────────
if settings.SENTRY_DSN:
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        environment=settings.SENTRY_ENVIRONMENT,
        enable_tracing=True,
        send_default_pii=True,
        # traces_sampler overrides traces_sample_rate when both are set
        traces_sampler=lambda ctx: (
            0.0
            if ctx.get("transaction_context", {}).get("name", "").startswith("/health")
            else settings.SENTRY_TRACES_SAMPLE_RATE
        ),
        # Ignore expected HTTP errors to save quota
        before_send=lambda event, hint: (
            None
            if hasattr(hint.get("exc_info", [None, None])[1], "status_code")
            and hint["exc_info"][1].status_code in (401, 403, 404, 422, 429)
            else event
        ),
    )
    logger.info("Sentry initialized (env=%s)", settings.SENTRY_ENVIRONMENT)


class SSEAwareGZipMiddleware:
    """Wraps GZipMiddleware but skips compression for SSE/streaming endpoints
    so tokens flush to the client immediately."""

    def __init__(self, app: ASGIApp, minimum_size: int = 500) -> None:
        self.app = app
        self.gzip = GZipMiddleware(app, minimum_size=minimum_size)

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "http" and "/stream" in scope.get("path", ""):
            await self.app(scope, receive, send)
        else:
            await self.gzip(scope, receive, send)


limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="Oumaa API", version="0.2.0")
app.state.limiter = limiter


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests. Please slow down."},
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all handler: logs to Sentry and returns a clean 500 response."""
    sentry_sdk.capture_exception(exc)
    logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )


# Support comma-separated FRONTEND_URL for multiple origins
# e.g. FRONTEND_URL=https://oumaa.vercel.app,http://localhost:3000
allowed_origins = [o.strip() for o in settings.FRONTEND_URL.split(",") if o.strip()]

app.add_middleware(SSEAwareGZipMiddleware, minimum_size=500)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=86400,  # Cache preflight responses for 24 hours
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(rooms.router, prefix="/api/v1")
app.include_router(subscriptions.router, prefix="/api/v1")
app.include_router(subscriptions.webhook_router, prefix="/api/v1")
app.include_router(knowledge.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok"}
