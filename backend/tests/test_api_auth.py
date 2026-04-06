"""Tests for app.api.auth — Authentication and MFA endpoints."""

from unittest.mock import AsyncMock, patch
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_ADMIN,
    configure_supabase_chain,
    make_supabase_response,
)


class TestVerifyToken:
    """Test POST /api/v1/auth/verify."""

    async def test_verify_returns_user_info(self, client, auth_user):
        response = await client.post("/api/v1/auth/verify")
        assert response.status_code == 200
        data = response.json()
        assert data["user_id"] == SAMPLE_USER["id"]
        assert data["email"] == SAMPLE_USER["email"]
        assert data["role"] == "user"

    async def test_verify_requires_auth(self, client):
        response = await client.post("/api/v1/auth/verify")
        assert response.status_code in (401, 403)


class TestGetMe:
    """Test GET /api/v1/auth/me."""

    async def test_returns_user_with_mfa_status(self, client, auth_user, mock_supabase):
        configure_supabase_chain(mock_supabase, data={"mfa_enabled": False})
        response = await client.get("/api/v1/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert data["user_id"] == SAMPLE_USER["id"]
        assert "mfa_enabled" in data

    async def test_requires_auth(self, client):
        response = await client.get("/api/v1/auth/me")
        assert response.status_code in (401, 403)


class TestMfaSendOtp:
    """Test POST /api/v1/auth/mfa/send-otp."""

    async def test_sends_otp_successfully(self, client, auth_user, mock_redis):
        with patch("app.api.auth.send_otp_email", return_value=True):
            response = await client.post("/api/v1/auth/mfa/send-otp")
            assert response.status_code == 200
            assert response.json()["status"] == "otp_sent"

    async def test_stores_otp_in_redis(self, client, auth_user, mock_redis):
        with patch("app.api.auth.send_otp_email", return_value=True):
            await client.post("/api/v1/auth/mfa/send-otp")
            mock_redis.setex.assert_called_once()

    async def test_returns_500_when_email_fails(self, client, auth_user, mock_redis):
        with patch("app.api.auth.send_otp_email", return_value=False):
            response = await client.post("/api/v1/auth/mfa/send-otp")
            assert response.status_code == 500


class TestMfaVerifyOtp:
    """Test POST /api/v1/auth/mfa/verify-otp."""

    async def test_verify_valid_otp(self, client, auth_user, mock_redis):
        mock_redis.get.return_value = "123456"
        response = await client.post(
            "/api/v1/auth/mfa/verify-otp",
            json={"code": "123456"},
        )
        assert response.status_code == 200
        assert response.json()["status"] == "verified"

    async def test_verify_invalid_otp(self, client, auth_user, mock_redis):
        mock_redis.get.return_value = "123456"
        response = await client.post(
            "/api/v1/auth/mfa/verify-otp",
            json={"code": "000000"},
        )
        assert response.status_code == 400

    async def test_verify_expired_otp(self, client, auth_user, mock_redis):
        mock_redis.get.return_value = None  # Expired
        response = await client.post(
            "/api/v1/auth/mfa/verify-otp",
            json={"code": "123456"},
        )
        assert response.status_code == 400
        assert "expired" in response.json()["detail"].lower()

    async def test_deletes_otp_after_verification(self, client, auth_user, mock_redis):
        mock_redis.get.return_value = "123456"
        await client.post("/api/v1/auth/mfa/verify-otp", json={"code": "123456"})
        mock_redis.delete.assert_called()


class TestMfaStatus:
    """Test GET /api/v1/auth/mfa/status."""

    async def test_admin_bypasses_mfa(self, client, auth_admin, mock_supabase):
        response = await client.get("/api/v1/auth/mfa/status")
        assert response.status_code == 200
        data = response.json()
        assert data["mfa_verified"] is True

    async def test_user_mfa_status(self, client, auth_user, mock_supabase, mock_redis):
        configure_supabase_chain(mock_supabase, data={"mfa_enabled": True})
        mock_redis.get.return_value = None  # Not verified
        response = await client.get("/api/v1/auth/mfa/status")
        assert response.status_code == 200
        data = response.json()
        assert data["mfa_enabled"] is True
        assert data["mfa_verified"] is False


class TestToggleMfa:
    """Test POST /api/v1/auth/mfa/toggle."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.post("/api/v1/auth/mfa/toggle", json={"enabled": True})
        assert response.status_code == 403

    async def test_admin_can_toggle(
        self, client, auth_admin, mock_supabase, mock_redis
    ):
        response = await client.post("/api/v1/auth/mfa/toggle", json={"enabled": False})
        assert response.status_code == 200
        assert response.json()["mfa_enabled"] is False


class TestToggleMfaForUser:
    """Test POST /api/v1/auth/mfa/toggle-user."""

    async def test_requires_admin(self, client, auth_user):
        response = await client.post(
            "/api/v1/auth/mfa/toggle-user",
            json={"user_id": "some-user", "enabled": True},
        )
        assert response.status_code == 403

    async def test_admin_can_toggle_for_user(
        self, client, auth_admin, mock_supabase, mock_redis
    ):
        response = await client.post(
            "/api/v1/auth/mfa/toggle-user",
            json={"user_id": "target-user", "enabled": False},
        )
        assert response.status_code == 200
        assert response.json()["user_id"] == "target-user"
