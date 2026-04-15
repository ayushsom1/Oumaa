from functools import cached_property
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Supabase
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str
    SUPABASE_SERVICE_ROLE_KEY: str
    SUPABASE_JWT_SECRET: str

    # Redis
    REDIS_URL: str
    SESSION_TTL_HOURS: int = 2

    # AI
    OPENROUTER_API_KEY: str
    OPENROUTER_MODEL: str = "anthropic/claude-3.5-sonnet"
    OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"
    EMBEDDING_MODEL: str = "openai/text-embedding-3-small"

    # Stripe (optional for dev)
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""

    # Email (Resend)
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = "OUMAA <noreply@oumaa.com>"
    MFA_OTP_TTL_SECONDS: int = 300  # 5 minutes

    # App
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"

    # Sentry (error monitoring)
    SENTRY_DSN: str = ""
    SENTRY_ENVIRONMENT: str = "development"
    SENTRY_TRACES_SAMPLE_RATE: float = 0.2

    @cached_property
    def frontend_origin(self) -> str:
        """Primary frontend origin for redirects (Stripe, emails, etc.).

        FRONTEND_URL may be comma-separated for CORS (e.g.
        "https://oumaa.com,https://www.oumaa.com"). This always returns the
        first origin, which should be the canonical one.
        """
        return self.FRONTEND_URL.split(",")[0].strip()

    @cached_property
    def allowed_origins(self) -> list[str]:
        """All allowed CORS origins parsed from FRONTEND_URL."""
        return [o.strip() for o in self.FRONTEND_URL.split(",") if o.strip()]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
