"""Simple in-memory TTL cache for frequently accessed, rarely changing data."""

import time
from typing import Any

_cache: dict[str, tuple[Any, float]] = {}


def get(key: str) -> Any | None:
    entry = _cache.get(key)
    if entry is None:
        return None
    value, expires_at = entry
    if time.time() > expires_at:
        _cache.pop(key, None)
        return None
    return value


def set(key: str, value: Any, ttl: int = 300) -> None:
    _cache[key] = (value, time.time() + ttl)


def delete(key: str) -> None:
    _cache.pop(key, None)


def invalidate_prefix(prefix: str) -> None:
    keys = [k for k in _cache if k.startswith(prefix)]
    for k in keys:
        _cache.pop(k, None)
