"""Tests for app.services.session_context — Redis session management."""

import json
from unittest.mock import AsyncMock, patch

from app.services import session_context
from app.services.session_context import (
    MAX_MESSAGES,
    TTL_SECONDS,
    _key,
    get_session,
    reset_session,
    update_session,
)


class TestSessionKey:
    """Test the Redis key generation."""

    def test_key_format(self):
        assert _key("room-1", "user-1") == "session:room-1:user-1"

    def test_key_with_uuids(self):
        key = _key(
            "550e8400-e29b-41d4-a716-446655440000",
            "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        )
        assert key.startswith("session:")
        assert "550e8400" in key


class TestGetSession:
    """Test get_session() behavior."""

    async def test_returns_empty_list_when_no_session(self, mock_redis):
        mock_redis.get.return_value = None
        result = await get_session("room-1", "user-1")
        assert result == []

    async def test_returns_parsed_messages(self, mock_redis):
        messages = [
            {"role": "user", "content": "Hello"},
            {"role": "assistant", "content": "Hi there!"},
        ]
        mock_redis.get.return_value = json.dumps(messages)
        result = await get_session("room-1", "user-1")
        assert len(result) == 2
        assert result[0]["role"] == "user"
        assert result[1]["role"] == "assistant"

    async def test_calls_redis_with_correct_key(self, mock_redis):
        mock_redis.get.return_value = None
        await get_session("room-abc", "user-xyz")
        mock_redis.get.assert_called_once_with("session:room-abc:user-xyz")


class TestUpdateSession:
    """Test update_session() behavior."""

    async def test_appends_user_and_ai_messages(self, mock_redis):
        mock_redis.get.return_value = None
        await update_session("room-1", "user-1", "Hello", "Hi there!")
        mock_redis.set.assert_called_once()
        args = mock_redis.set.call_args
        stored = json.loads(args[0][1])
        assert len(stored) == 2
        assert stored[0] == {"role": "user", "content": "Hello"}
        assert stored[1] == {"role": "assistant", "content": "Hi there!"}

    async def test_appends_to_existing_session(self, mock_redis):
        existing = [
            {"role": "user", "content": "First"},
            {"role": "assistant", "content": "Response"},
        ]
        mock_redis.get.return_value = json.dumps(existing)
        await update_session("room-1", "user-1", "Second", "Response 2")
        stored = json.loads(mock_redis.set.call_args[0][1])
        assert len(stored) == 4

    async def test_trims_to_max_messages(self, mock_redis):
        # Create a session at max capacity
        existing = [
            {"role": "user", "content": f"msg-{i}"} for i in range(MAX_MESSAGES)
        ]
        mock_redis.get.return_value = json.dumps(existing)
        await update_session("room-1", "user-1", "new", "response")
        stored = json.loads(mock_redis.set.call_args[0][1])
        assert len(stored) == MAX_MESSAGES

    async def test_sets_ttl(self, mock_redis):
        mock_redis.get.return_value = None
        await update_session("room-1", "user-1", "Hi", "Hello")
        args = mock_redis.set.call_args
        assert args[1]["ex"] == TTL_SECONDS


class TestResetSession:
    """Test reset_session() behavior."""

    async def test_deletes_session_key(self, mock_redis):
        await reset_session("room-1", "user-1")
        mock_redis.delete.assert_called_once_with("session:room-1:user-1")
