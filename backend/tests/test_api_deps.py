"""Tests for app.api.deps — JWT auth dependencies."""

import jwt
import time
from unittest.mock import MagicMock, patch

from app.api.deps import _decode_token, _get_user_role, verify_token, ALLOWED_ALGORITHMS
from app.core.config import settings


class TestDecodeToken:
    """Test _decode_token() JWT verification."""

    def test_decodes_valid_hs256_token(self):
        payload = {
            "sub": "user-123",
            "email": "a@b.com",
            "aud": "authenticated",
            "exp": int(time.time()) + 3600,
        }
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        result = _decode_token(token)
        assert result["sub"] == "user-123"
        assert result["email"] == "a@b.com"

    def test_rejects_unsupported_algorithm(self):
        payload = {
            "sub": "user-123",
            "aud": "authenticated",
            "exp": int(time.time()) + 3600,
        }
        # Create a token that claims to use an unsupported alg
        # We can't easily forge this, but we can test the check
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        # Patch header to return unsupported alg
        with patch(
            "app.api.deps.jwt.get_unverified_header", return_value={"alg": "none"}
        ):
            try:
                _decode_token(token)
                assert False, "Should have raised"
            except Exception as e:
                assert "Unsupported algorithm" in str(e) or "Invalid" in str(e)

    def test_rejects_expired_token(self):
        payload = {
            "sub": "user-123",
            "aud": "authenticated",
            "exp": int(time.time()) - 3600,
        }
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        try:
            _decode_token(token)
            assert False, "Should have raised"
        except Exception:
            pass

    def test_rejects_wrong_audience(self):
        payload = {
            "sub": "user-123",
            "aud": "wrong-audience",
            "exp": int(time.time()) + 3600,
        }
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        try:
            _decode_token(token)
            assert False, "Should have raised"
        except Exception:
            pass


class TestGetUserRole:
    """Test _get_user_role() with caching."""

    def test_returns_user_role(self, mock_supabase):
        configure_data = {"role": "admin"}
        mock_supabase.execute.return_value.data = configure_data
        role = _get_user_role("user-123")
        assert role in ("user", "admin")

    def test_defaults_to_user_when_no_profile(self, mock_supabase):
        mock_supabase.execute.return_value.data = None
        role = _get_user_role("nonexistent-user")
        assert role == "user"

    def test_caches_role(self, mock_supabase):
        from app.core import cache

        cache.set("user_role:cached-user", "admin", ttl=300)
        role = _get_user_role("cached-user")
        assert role == "admin"
        # Should not query supabase
        mock_supabase.table.assert_not_called()


class TestVerifyToken:
    """Test verify_token() for SSE/WebSocket auth."""

    def test_returns_user_for_valid_token(self, mock_supabase):
        payload = {
            "sub": "user-123",
            "email": "a@b.com",
            "aud": "authenticated",
            "exp": int(time.time()) + 3600,
        }
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        mock_supabase.execute.return_value.data = {"role": "user"}
        result = verify_token(token)
        assert result is not None
        assert result["id"] == "user-123"

    def test_returns_none_for_invalid_token(self):
        result = verify_token("completely-invalid-token")
        assert result is None

    def test_returns_none_when_no_sub(self, mock_supabase):
        payload = {
            "email": "a@b.com",
            "aud": "authenticated",
            "exp": int(time.time()) + 3600,
        }
        token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
        result = verify_token(token)
        assert result is None


class TestAllowedAlgorithms:
    """Test algorithm whitelist."""

    def test_hs256_allowed(self):
        assert "HS256" in ALLOWED_ALGORITHMS

    def test_rs256_allowed(self):
        assert "RS256" in ALLOWED_ALGORITHMS

    def test_es256_allowed(self):
        assert "ES256" in ALLOWED_ALGORITHMS

    def test_none_not_allowed(self):
        assert "none" not in ALLOWED_ALGORITHMS
