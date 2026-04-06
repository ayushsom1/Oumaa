"""Tests for app.core.config — Pydantic settings."""

from app.core.config import Settings, settings


class TestSettings:
    """Test the Settings class and singleton."""

    def test_settings_loads_from_env(self):
        """Settings should load test env vars set in conftest.py."""
        assert settings.SUPABASE_URL == "https://test.supabase.co"
        assert settings.SUPABASE_ANON_KEY == "test-anon-key"
        assert settings.SUPABASE_SERVICE_ROLE_KEY == "test-service-role-key"

    def test_settings_has_redis_url(self):
        assert settings.REDIS_URL == "redis://localhost:6379"

    def test_settings_has_openrouter_config(self):
        assert settings.OPENROUTER_API_KEY == "test-openrouter-key"
        assert settings.OPENROUTER_BASE_URL == "https://openrouter.ai/api/v1"
        assert settings.OPENROUTER_MODEL == "test/model"

    def test_settings_default_session_ttl(self):
        assert settings.SESSION_TTL_HOURS == 2

    def test_settings_default_embedding_model(self):
        assert settings.EMBEDDING_MODEL == "test/embedding-model"

    def test_settings_stripe_config(self):
        assert settings.STRIPE_SECRET_KEY == "sk_test_xxx"

    def test_settings_frontend_url(self):
        assert settings.FRONTEND_URL == "http://localhost:3000"

    def test_settings_mfa_otp_ttl(self):
        assert settings.MFA_OTP_TTL_SECONDS == 300
