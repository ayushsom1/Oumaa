"""Tests for app.main — FastAPI app setup, middleware, health check."""

from unittest.mock import patch, MagicMock, AsyncMock
from tests.conftest import SAMPLE_USER


class TestHealthEndpoint:
    """Test GET /health."""

    async def test_health_returns_ok(self, client):
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestCORSMiddleware:
    """Test CORS configuration."""

    async def test_cors_allows_configured_origin(self, client):
        response = await client.options(
            "/health",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "GET",
            },
        )
        assert response.status_code in (200, 204)

    async def test_cors_headers_present_on_response(self, client):
        response = await client.get(
            "/health",
            headers={"Origin": "http://localhost:3000"},
        )
        assert "access-control-allow-origin" in response.headers


class TestSSEAwareGZipMiddleware:
    """Test the SSE-aware GZip middleware."""

    async def test_non_stream_endpoints_work(self, client):
        response = await client.get("/health")
        assert response.status_code == 200

    async def test_stream_endpoints_bypass_gzip(self, client):
        response = await client.get(
            "/api/v1/rooms/notifications/stream",
            params={"token": ""},
        )
        # Should fail with 401 (token required), not a middleware error
        assert response.status_code == 401


class TestRateLimiting:
    """Test rate limit handler returns 429."""

    async def test_rate_limit_handler_returns_429(self):
        from app.main import rate_limit_handler
        from slowapi.errors import RateLimitExceeded

        mock_request = MagicMock()
        mock_limit = MagicMock()
        mock_limit.error_message = None
        exc = RateLimitExceeded(mock_limit)
        response = await rate_limit_handler(mock_request, exc)
        assert response.status_code == 429


class TestRouterRegistration:
    """Test that all routers are registered and return non-404."""

    async def test_auth_routes_exist(self, client, auth_user):
        response = await client.post("/api/v1/auth/verify")
        assert response.status_code != 404

    async def test_rooms_routes_exist(self, client, auth_user):
        with patch("app.api.rooms.room_service") as mock_rs:
            mock_rs.get_user_rooms.return_value = []
            response = await client.get("/api/v1/rooms")
            assert response.status_code != 404

    async def test_subscriptions_routes_exist(self, client):
        with patch("app.api.subscriptions.subscription_service") as mock_ss:
            mock_ss.get_plans.return_value = []
            response = await client.get("/api/v1/subscriptions/plans")
            assert response.status_code != 404

    async def test_knowledge_routes_exist(self, client, auth_admin, mock_supabase):
        from tests.conftest import configure_supabase_chain

        configure_supabase_chain(mock_supabase, data=[])
        response = await client.get("/api/v1/knowledge/documents")
        assert response.status_code != 404

    async def test_webhook_routes_exist(self, client):
        response = await client.post(
            "/api/v1/webhooks/stripe",
            content=b"{}",
            headers={"stripe-signature": "test"},
        )
        assert response.status_code != 404
