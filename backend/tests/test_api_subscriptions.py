"""Tests for app.api.subscriptions — Subscription plans, checkout, webhooks."""

from unittest.mock import MagicMock, patch
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_SUBSCRIPTION_PLAN,
    configure_supabase_chain,
    make_supabase_response,
)


class TestListPlans:
    """Test GET /api/v1/subscriptions/plans."""

    async def test_returns_plans(self, client, mock_supabase):
        plans = [SAMPLE_SUBSCRIPTION_PLAN]
        configure_supabase_chain(mock_supabase, data=plans)
        response = await client.get("/api/v1/subscriptions/plans")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["room_type"] == "us"

    async def test_accepts_currency_param(self, client, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        response = await client.get("/api/v1/subscriptions/plans?currency=INR")
        assert response.status_code == 200

    async def test_no_auth_required(self, client, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        response = await client.get("/api/v1/subscriptions/plans")
        assert response.status_code == 200


class TestSubscriptionStatus:
    """Test GET /api/v1/subscriptions/status/{room_type}."""

    async def test_returns_status(self, client, auth_user, mock_supabase):
        sub = {
            "subscription_plans": {"room_type": "us"},
            "status": "active",
            "id": "sub-1",
        }
        configure_supabase_chain(mock_supabase, data=[sub])
        response = await client.get("/api/v1/subscriptions/status/us")
        assert response.status_code == 200
        data = response.json()
        assert data["subscribed"] is True

    async def test_returns_not_subscribed(self, client, auth_user, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        response = await client.get("/api/v1/subscriptions/status/coach")
        assert response.status_code == 200
        assert response.json()["subscribed"] is False

    async def test_requires_auth(self, client):
        response = await client.get("/api/v1/subscriptions/status/me")
        assert response.status_code in (401, 403)


class TestMySubscriptions:
    """Test GET /api/v1/subscriptions/my-subscriptions."""

    async def test_returns_room_types(self, client, auth_user, mock_supabase):
        subs = [{"subscription_plans": {"room_type": "us"}}]
        configure_supabase_chain(mock_supabase, data=subs)
        response = await client.get("/api/v1/subscriptions/my-subscriptions")
        assert response.status_code == 200
        data = response.json()
        assert "me" in data  # Always included
        assert "us" in data

    async def test_requires_auth(self, client):
        response = await client.get("/api/v1/subscriptions/my-subscriptions")
        assert response.status_code in (401, 403)


class TestCheckout:
    """Test POST /api/v1/subscriptions/checkout."""

    async def test_creates_checkout_session(self, client, auth_user):
        with patch("app.api.subscriptions.stripe") as mock_stripe:
            mock_session = MagicMock()
            mock_session.url = "https://checkout.stripe.com/test"
            mock_stripe.checkout.Session.create.return_value = mock_session
            response = await client.post(
                "/api/v1/subscriptions/checkout",
                json={"plan_id": "plan-1", "price_id": "price_xxx"},
            )
            assert response.status_code == 200
            assert response.json()["checkout_url"] == "https://checkout.stripe.com/test"

    async def test_requires_auth(self, client):
        response = await client.post(
            "/api/v1/subscriptions/checkout",
            json={"plan_id": "plan-1", "price_id": "price_xxx"},
        )
        assert response.status_code in (401, 403)


class TestStripeWebhook:
    """Test POST /api/v1/webhooks/stripe."""

    async def test_invalid_payload_returns_400(self, client):
        """Webhook with invalid payload should return 400."""
        import stripe as real_stripe

        with patch.object(
            real_stripe.Webhook,
            "construct_event",
            side_effect=ValueError("Bad payload"),
        ):
            response = await client.post(
                "/api/v1/webhooks/stripe",
                content=b"invalid",
                headers={"stripe-signature": "bad-sig"},
            )
            assert response.status_code == 400
