"""Tests for app.core.cache — in-memory TTL cache."""

import time
from unittest.mock import patch

from app.core import cache


class TestCacheGet:
    """Test cache.get() behavior."""

    def test_get_returns_none_for_missing_key(self):
        assert cache.get("nonexistent") is None

    def test_get_returns_stored_value(self):
        cache.set("key1", "value1", ttl=60)
        assert cache.get("key1") == "value1"

    def test_get_returns_none_for_expired_key(self):
        cache.set("expired", "data", ttl=1)
        # Simulate time passing
        with patch("app.core.cache.time") as mock_time:
            mock_time.time.return_value = time.time() + 10
            assert cache.get("expired") is None

    def test_get_removes_expired_key_from_internal_dict(self):
        cache.set("temp", "data", ttl=1)
        with patch("app.core.cache.time") as mock_time:
            mock_time.time.return_value = time.time() + 10
            cache.get("temp")
        assert "temp" not in cache._cache


class TestCacheSet:
    """Test cache.set() behavior."""

    def test_set_stores_value(self):
        cache.set("k", "v", ttl=300)
        assert cache.get("k") == "v"

    def test_set_overwrites_existing_value(self):
        cache.set("k", "old")
        cache.set("k", "new")
        assert cache.get("k") == "new"

    def test_set_stores_complex_types(self):
        cache.set("dict_key", {"a": 1, "b": [2, 3]})
        assert cache.get("dict_key") == {"a": 1, "b": [2, 3]}

    def test_set_stores_none_value(self):
        cache.set("none_key", None)
        # get returns None for missing OR None-valued keys
        # but the key exists in _cache
        assert "none_key" in cache._cache


class TestCacheDelete:
    """Test cache.delete() behavior."""

    def test_delete_removes_key(self):
        cache.set("to_delete", "data")
        cache.delete("to_delete")
        assert cache.get("to_delete") is None

    def test_delete_nonexistent_key_does_not_raise(self):
        cache.delete("does_not_exist")  # Should not raise


class TestCacheInvalidatePrefix:
    """Test cache.invalidate_prefix() behavior."""

    def test_invalidate_removes_matching_keys(self):
        cache.set("user_role:abc", "admin")
        cache.set("user_role:def", "user")
        cache.set("other:xyz", "data")
        cache.invalidate_prefix("user_role:")
        assert cache.get("user_role:abc") is None
        assert cache.get("user_role:def") is None
        assert cache.get("other:xyz") == "data"

    def test_invalidate_no_match_does_nothing(self):
        cache.set("key1", "val1")
        cache.invalidate_prefix("nomatch:")
        assert cache.get("key1") == "val1"
