"""
Shared test fixtures for the Oumaa backend test suite.

CRITICAL: Environment variables are set at module level BEFORE any app code
is imported. Many app modules (config, supabase, redis, openrouter, embeddings,
email_service, session_context) execute code at import time that reads settings
and creates clients. If env vars aren't set first, pydantic-settings will raise
validation errors and client constructors will fail.

After env vars are set, we patch the module-level singletons (supabase client,
redis client, openrouter client, etc.) so tests never hit real external services.
"""

import os

# ──────────────────────────────────────────────────────────────────────────────
# 1. SET ENVIRONMENT VARIABLES BEFORE ANY APP IMPORTS
#    This MUST happen at module level, not inside a fixture, because
#    `from app.core.config import settings` runs Settings() immediately.
# ──────────────────────────────────────────────────────────────────────────────

_TEST_ENV = {
    "SUPABASE_URL": "https://test.supabase.co",
    "SUPABASE_ANON_KEY": "test-anon-key",
    "SUPABASE_SERVICE_ROLE_KEY": "test-service-role-key",
    "SUPABASE_JWT_SECRET": "test-jwt-secret-at-least-32-characters-long",
    "REDIS_URL": "redis://localhost:6379",
    "OPENROUTER_API_KEY": "test-openrouter-key",
    "OPENROUTER_BASE_URL": "https://openrouter.ai/api/v1",
    "OPENROUTER_MODEL": "test/model",
    "EMBEDDING_MODEL": "test/embedding-model",
    "STRIPE_SECRET_KEY": "sk_test_xxx",
    "STRIPE_WEBHOOK_SECRET": "whsec_test_xxx",
    "RESEND_API_KEY": "re_test_xxx",
    "FRONTEND_URL": "http://localhost:3000",
    "BACKEND_URL": "http://localhost:8000",
    "SESSION_TTL_HOURS": "2",
}

for key, value in _TEST_ENV.items():
    os.environ[key] = value


# ──────────────────────────────────────────────────────────────────────────────
# 2. PATCH MODULE-LEVEL SINGLETONS
#    These modules create clients at import time. We must intercept them
#    before the app's routers/services import them transitively.
# ──────────────────────────────────────────────────────────────────────────────

from unittest.mock import AsyncMock, MagicMock, patch  # noqa: E402
import sys  # noqa: E402


def _build_supabase_mock() -> MagicMock:
    """Build a mock that mimics the Supabase client's fluent query builder.

    Supabase queries are chained:
        supabase.table("x").select("y").eq("a", "b").execute()

    Every intermediate method must return the mock itself so chaining works,
    and .execute() returns a response-like object with .data and .count.
    """
    mock = MagicMock()

    # Default execute response
    execute_result = MagicMock()
    execute_result.data = []
    execute_result.count = 0

    # All chainable methods return the same mock so .table().select().eq().execute() works
    chainable_methods = [
        "table",
        "select",
        "insert",
        "update",
        "delete",
        "upsert",
        "eq",
        "neq",
        "gt",
        "gte",
        "lt",
        "lte",
        "like",
        "ilike",
        "is_",
        "in_",
        "not_",
        "or_",
        "filter",
        "order",
        "limit",
        "range",
        "offset",
        "single",
        "maybe_single",
        "rpc",
    ]
    for method_name in chainable_methods:
        getattr(mock, method_name).return_value = mock

    mock.execute.return_value = execute_result

    return mock


def _build_redis_mock() -> AsyncMock:
    """Build an async mock for the redis.asyncio client.

    All redis operations (get, set, setex, delete, keys, etc.) are async,
    so we use AsyncMock. Default return values mimic a cold/empty cache.
    """
    mock = AsyncMock()
    mock.get.return_value = None
    mock.set.return_value = True
    mock.setex.return_value = True
    mock.delete.return_value = 1
    mock.keys.return_value = []
    mock.exists.return_value = 0
    mock.expire.return_value = True
    mock.ttl.return_value = -2  # Key does not exist
    mock.ping.return_value = True
    return mock


def _build_openrouter_mock() -> MagicMock:
    """Build a mock for the AsyncOpenAI client used with OpenRouter.

    The app calls:
        openrouter_client.chat.completions.create(model=..., messages=...)
    which returns a completion object with choices[0].message.content.
    """
    mock = MagicMock()

    # Non-streaming completion response
    completion = MagicMock()
    choice = MagicMock()
    choice.message.content = "This is a test AI response."
    choice.delta.content = "This is a test AI response."
    completion.choices = [choice]
    usage = MagicMock()
    usage.total_tokens = 42
    completion.usage = usage

    # chat.completions.create is async
    mock.chat.completions.create = AsyncMock(return_value=completion)

    # embeddings.create is async
    embedding_response = MagicMock()
    embedding_data = MagicMock()
    embedding_data.embedding = [0.1] * 1536  # text-embedding-3-small dimension
    embedding_response.data = [embedding_data]
    mock.embeddings.create = AsyncMock(return_value=embedding_response)

    return mock


# Create the mock instances that will replace real singletons
_mock_supabase = _build_supabase_mock()
_mock_redis = _build_redis_mock()
_mock_openrouter = _build_openrouter_mock()
_mock_embeddings_client = (
    _build_openrouter_mock()
)  # embeddings.py uses its own AsyncOpenAI

# Patch the modules BEFORE they are imported by app code.
# We use sys.modules manipulation + patch to ensure the singletons are replaced.
# First, let the modules load (they'll try to create real clients with our test env vars),
# then we overwrite the singleton references.

# Import app modules — env vars are already set so Settings() won't fail.
# The supabase/redis/openrouter constructors may fail or create dummy clients,
# but we immediately overwrite them below.

# Patch supabase.create_client so it doesn't make a real HTTP call
with patch("supabase.create_client", return_value=_mock_supabase):
    import app.core.supabase  # noqa: E402

app.core.supabase.supabase = _mock_supabase

# Patch redis.asyncio.from_url so it doesn't try to connect
with patch("redis.asyncio.from_url", return_value=_mock_redis):
    import app.core.redis  # noqa: E402

app.core.redis.redis_client = _mock_redis

# Patch AsyncOpenAI in openrouter module
with patch("openai.AsyncOpenAI", return_value=_mock_openrouter):
    import app.core.openrouter  # noqa: E402

app.core.openrouter.openrouter_client = _mock_openrouter

# Patch the embeddings module's own AsyncOpenAI client
with patch("openai.AsyncOpenAI", return_value=_mock_embeddings_client):
    import app.rag.embeddings  # noqa: E402

app.rag.embeddings._client = _mock_embeddings_client

# Patch resend at module level (email_service sets resend.api_key at import time)
with patch.dict("sys.modules", {"resend": MagicMock()}):
    # If email_service was already imported, re-patch; otherwise this prevents real import
    pass

import app.services.email_service  # noqa: E402

app.services.email_service.resend = MagicMock()

# Patch stripe module
import stripe as _stripe_module  # noqa: E402

_stripe_module.api_key = "sk_test_xxx"

# Now safe to import the rest of the app
import app.main  # noqa: E402
from app.api.deps import get_current_user, require_admin  # noqa: E402

# ──────────────────────────────────────────────────────────────────────────────
# 3. PYTEST FIXTURES
# ──────────────────────────────────────────────────────────────────────────────

import pytest  # noqa: E402
from httpx import AsyncClient, ASGITransport  # noqa: E402


# ── Sample Data ──────────────────────────────────────────────────────────────

SAMPLE_USER = {
    "id": "user-uuid-1234-5678-abcd",
    "email": "testuser@example.com",
    "role": "user",
    "session_id": "session-uuid-1234",
}

SAMPLE_ADMIN = {
    "id": "admin-uuid-1234-5678-abcd",
    "email": "admin@example.com",
    "role": "admin",
    "session_id": "session-uuid-admin",
}

SAMPLE_ROOM_ME = {
    "id": "room-me-uuid-1234",
    "type": "me",
    "name": "My AI Chat",
    "status": "active",
    "created_by": SAMPLE_USER["id"],
    "my_role": "owner",
    "settings": {},
    "system_prompt": None,
    "created_at": "2025-01-01T00:00:00+00:00",
    "updated_at": "2025-01-01T00:00:00+00:00",
}

SAMPLE_ROOM_US = {
    "id": "room-us-uuid-1234",
    "type": "us",
    "name": "Group Chat",
    "status": "active",
    "created_by": SAMPLE_USER["id"],
    "my_role": "owner",
    "settings": {},
    "system_prompt": None,
    "created_at": "2025-01-01T00:00:00+00:00",
    "updated_at": "2025-01-01T00:00:00+00:00",
}

SAMPLE_ROOM_COACH = {
    "id": "room-coach-uuid-1234",
    "type": "coach",
    "name": "Coaching Session",
    "status": "active",
    "created_by": SAMPLE_USER["id"],
    "my_role": "owner",
    "settings": {},
    "system_prompt": None,
    "created_at": "2025-01-01T00:00:00+00:00",
    "updated_at": "2025-01-01T00:00:00+00:00",
}

SAMPLE_SUBSCRIPTION_PLAN = {
    "id": "plan-uuid-1234",
    "name": "Us Room Monthly",
    "room_type": "us",
    "price_cents": 1999,
    "billing_interval": "monthly",
    "stripe_price_id": "price_test_xxx",
    "features": {},
    "is_active": True,
    "currency": "USD",
    "created_at": "2025-01-01T00:00:00+00:00",
}

SAMPLE_MESSAGE = {
    "id": "msg-uuid-1234",
    "room_id": SAMPLE_ROOM_ME["id"],
    "user_id": SAMPLE_USER["id"],
    "content": "Hello, AI!",
    "is_ai_response": False,
    "ai_model_used": None,
    "ai_tokens_used": None,
    "response_time_ms": None,
    "metadata": {},
    "created_at": "2025-01-01T00:00:00+00:00",
}


# ── Mock Singletons (reset before each test) ────────────────────────────────


@pytest.fixture(autouse=True)
def reset_mocks():
    """Reset all mock call history before each test.

    This ensures tests are isolated — one test's mock setup doesn't leak
    into another. We reset call counts/args but preserve the return_value
    structure built by the _build_*_mock() helpers.
    """
    _mock_supabase.reset_mock()
    _mock_redis.reset_mock()
    _mock_openrouter.reset_mock()
    _mock_embeddings_client.reset_mock()

    # Re-apply default return values after reset (reset_mock clears them)
    _reapply_supabase_defaults(_mock_supabase)
    _reapply_redis_defaults(_mock_redis)
    _reapply_openrouter_defaults(_mock_openrouter)
    _reapply_openrouter_defaults(_mock_embeddings_client)

    # Clear the in-memory TTL cache between tests
    from app.core import cache

    cache._cache.clear()

    yield


def _reapply_supabase_defaults(mock: MagicMock):
    """Restore the fluent query builder chain after reset_mock()."""
    execute_result = MagicMock()
    execute_result.data = []
    execute_result.count = 0

    chainable_methods = [
        "table",
        "select",
        "insert",
        "update",
        "delete",
        "upsert",
        "eq",
        "neq",
        "gt",
        "gte",
        "lt",
        "lte",
        "like",
        "ilike",
        "is_",
        "in_",
        "not_",
        "or_",
        "filter",
        "order",
        "limit",
        "range",
        "offset",
        "single",
        "maybe_single",
        "rpc",
    ]
    for method_name in chainable_methods:
        attr = getattr(mock, method_name)
        attr.return_value = mock
        attr.side_effect = None

    mock.execute.return_value = execute_result
    mock.execute.side_effect = None


def _reapply_redis_defaults(mock: AsyncMock):
    """Restore async redis defaults after reset_mock()."""
    mock.get.return_value = None
    mock.set.return_value = True
    mock.setex.return_value = True
    mock.delete.return_value = 1
    mock.keys.return_value = []
    mock.exists.return_value = 0
    mock.expire.return_value = True
    mock.ttl.return_value = -2
    mock.ping.return_value = True


def _reapply_openrouter_defaults(mock: MagicMock):
    """Restore OpenRouter/OpenAI mock defaults after reset_mock()."""
    completion = MagicMock()
    choice = MagicMock()
    choice.message.content = "This is a test AI response."
    choice.delta.content = "This is a test AI response."
    completion.choices = [choice]
    usage = MagicMock()
    usage.total_tokens = 42
    completion.usage = usage
    mock.chat.completions.create = AsyncMock(return_value=completion)

    embedding_response = MagicMock()
    embedding_data = MagicMock()
    embedding_data.embedding = [0.1] * 1536
    embedding_response.data = [embedding_data]
    mock.embeddings.create = AsyncMock(return_value=embedding_response)


# ── Expose mocks as fixtures for direct use in tests ─────────────────────────


@pytest.fixture
def mock_supabase() -> MagicMock:
    """The mocked Supabase client. Use this to configure return values per test.

    Example:
        def test_something(mock_supabase):
            mock_supabase.execute.return_value.data = [{"id": "123"}]
    """
    return _mock_supabase


@pytest.fixture
def mock_redis() -> AsyncMock:
    """The mocked async Redis client.

    Example:
        async def test_something(mock_redis):
            mock_redis.get.return_value = '{"key": "value"}'
    """
    return _mock_redis


@pytest.fixture
def mock_openrouter() -> MagicMock:
    """The mocked OpenRouter (AsyncOpenAI) client.

    Example:
        async def test_something(mock_openrouter):
            completion = MagicMock()
            completion.choices[0].message.content = "Custom response"
            mock_openrouter.chat.completions.create.return_value = completion
    """
    return _mock_openrouter


@pytest.fixture
def mock_embeddings() -> MagicMock:
    """The mocked embeddings client (separate AsyncOpenAI instance in rag/embeddings.py)."""
    return _mock_embeddings_client


# ── Auth Override Fixtures ───────────────────────────────────────────────────


@pytest.fixture
def auth_user():
    """Override get_current_user to return SAMPLE_USER (regular user).

    Usage:
        async def test_endpoint(client, auth_user):
            response = await client.get("/api/v1/rooms")
            assert response.status_code == 200
    """
    app.main.app.dependency_overrides[get_current_user] = lambda: SAMPLE_USER
    yield SAMPLE_USER
    app.main.app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def auth_admin():
    """Override get_current_user AND require_admin to return SAMPLE_ADMIN.

    Usage:
        async def test_admin_endpoint(client, auth_admin):
            response = await client.get("/api/v1/rooms/admin/all")
            assert response.status_code == 200
    """
    app.main.app.dependency_overrides[get_current_user] = lambda: SAMPLE_ADMIN
    app.main.app.dependency_overrides[require_admin] = lambda: SAMPLE_ADMIN
    yield SAMPLE_ADMIN
    app.main.app.dependency_overrides.pop(get_current_user, None)
    app.main.app.dependency_overrides.pop(require_admin, None)


def make_auth_user(
    user_id: str = "custom-user-uuid",
    email: str = "custom@example.com",
    role: str = "user",
    session_id: str = "custom-session-uuid",
) -> dict:
    """Factory to create a custom authenticated user for edge-case tests.

    Usage:
        def test_specific_user(client):
            user = make_auth_user(user_id="abc", role="admin")
            app.main.app.dependency_overrides[get_current_user] = lambda: user
            # ... test ...
            app.main.app.dependency_overrides.pop(get_current_user, None)
    """
    return {
        "id": user_id,
        "email": email,
        "role": role,
        "session_id": session_id,
    }


# ── HTTP Test Client ─────────────────────────────────────────────────────────


@pytest.fixture
async def client():
    """Async HTTP test client for the FastAPI app.

    Uses httpx.AsyncClient with ASGITransport — no real server is started.
    The base_url is arbitrary but must be a valid URL for httpx.

    Usage:
        async def test_health(client):
            response = await client.get("/health")
            assert response.status_code == 200
    """
    transport = ASGITransport(app=app.main.app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

    # Clean up any dependency overrides after each test that uses the client
    app.main.app.dependency_overrides.clear()


# ── Supabase Response Helpers ────────────────────────────────────────────────


def make_supabase_response(data=None, count=None):
    """Create a mock Supabase execute() response.

    Usage:
        mock_supabase.execute.return_value = make_supabase_response(
            data=[{"id": "123", "name": "Test"}],
            count=1,
        )
    """
    response = MagicMock()
    response.data = data if data is not None else []
    response.count = (
        count if count is not None else (len(response.data) if response.data else 0)
    )
    return response


def configure_supabase_chain(mock: MagicMock, data=None, count=None):
    """Configure the supabase mock so any chain of calls returns the given data.

    This is a convenience for the common pattern where you want
    supabase.table("x").select("y").eq("a", "b").execute() to return specific data.

    Usage:
        configure_supabase_chain(mock_supabase, data=[{"id": "room-1", "type": "me"}])
    """
    mock.execute.return_value = make_supabase_response(data=data, count=count)
