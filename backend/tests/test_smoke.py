"""Smoke tests to verify the test infrastructure works correctly."""

import pytest
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_ADMIN,
    SAMPLE_ROOM_ME,
    make_supabase_response,
    configure_supabase_chain,
    make_auth_user,
)


class TestHealthEndpoint:
    """Verify the test client can reach the app."""

    async def test_health_returns_ok(self, client):
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestAuthFixtures:
    """Verify auth override fixtures work."""

    async def test_unauthenticated_request_returns_401_or_403(self, client):
        response = await client.get("/api/v1/rooms")
        assert response.status_code in (401, 403)

    async def test_auth_user_fixture_overrides_dependency(self, client, auth_user):
        # With auth_user, the endpoint should not return 401
        # It may return empty data since supabase is mocked with empty results
        response = await client.get("/api/v1/rooms")
        assert response.status_code == 200

    async def test_auth_admin_fixture_overrides_dependency(self, client, auth_admin):
        response = await client.get("/api/v1/rooms/admin/all")
        assert response.status_code == 200


class TestMockSupabase:
    """Verify the Supabase mock's fluent chain works."""

    def test_chain_returns_self(self, mock_supabase):
        result = mock_supabase.table("rooms").select("*").eq("id", "123")
        # The chain should resolve back to the mock
        assert result is mock_supabase

    def test_execute_returns_default_empty(self, mock_supabase):
        result = mock_supabase.table("rooms").select("*").execute()
        assert result.data == []
        assert result.count == 0

    def test_configure_chain_sets_data(self, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[{"id": "1", "name": "Test"}])
        result = mock_supabase.table("anything").select("*").execute()
        assert len(result.data) == 1
        assert result.data[0]["id"] == "1"

    def test_make_supabase_response(self):
        resp = make_supabase_response(data=[{"a": 1}], count=5)
        assert resp.data == [{"a": 1}]
        assert resp.count == 5


class TestMockRedis:
    """Verify the Redis mock works for async operations."""

    async def test_get_returns_none_by_default(self, mock_redis):
        result = await mock_redis.get("any-key")
        assert result is None

    async def test_set_returns_true(self, mock_redis):
        result = await mock_redis.set("key", "value")
        assert result is True

    async def test_custom_return_value(self, mock_redis):
        mock_redis.get.return_value = '{"messages": []}'
        result = await mock_redis.get("session:room:user")
        assert result == '{"messages": []}'


class TestMockOpenRouter:
    """Verify the OpenRouter mock returns valid completion structure."""

    async def test_chat_completion_returns_content(self, mock_openrouter):
        result = await mock_openrouter.chat.completions.create(
            model="test/model",
            messages=[{"role": "user", "content": "Hello"}],
        )
        assert result.choices[0].message.content == "This is a test AI response."
        assert result.usage.total_tokens == 42

    async def test_embeddings_returns_vector(self, mock_embeddings):
        result = await mock_embeddings.embeddings.create(
            model="test/embedding-model",
            input="test text",
        )
        assert len(result.data[0].embedding) == 1536


class TestMockIsolation:
    """Verify mocks are reset between tests (autouse fixture)."""

    async def test_first_set_custom_redis_value(self, mock_redis):
        mock_redis.get.return_value = "custom-value"
        result = await mock_redis.get("key")
        assert result == "custom-value"

    async def test_second_redis_is_reset(self, mock_redis):
        # This test runs after the one above; mock should be reset
        result = await mock_redis.get("key")
        assert result is None


class TestMakeAuthUser:
    """Verify the auth user factory."""

    def test_creates_custom_user(self):
        user = make_auth_user(user_id="xyz", email="xyz@test.com", role="admin")
        assert user["id"] == "xyz"
        assert user["email"] == "xyz@test.com"
        assert user["role"] == "admin"

    def test_default_values(self):
        user = make_auth_user()
        assert user["id"] == "custom-user-uuid"
        assert user["role"] == "user"


class TestSampleData:
    """Verify sample data fixtures are consistent."""

    def test_sample_user_has_required_fields(self):
        assert "id" in SAMPLE_USER
        assert "email" in SAMPLE_USER
        assert "role" in SAMPLE_USER
        assert SAMPLE_USER["role"] == "user"

    def test_sample_admin_has_admin_role(self):
        assert SAMPLE_ADMIN["role"] == "admin"

    def test_sample_room_references_user(self):
        assert SAMPLE_ROOM_ME["created_by"] == SAMPLE_USER["id"]
