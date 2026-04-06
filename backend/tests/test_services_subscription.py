"""Tests for app.services.subscription_service — Subscription logic."""

from unittest.mock import MagicMock, patch
from tests.conftest import (
    SAMPLE_USER,
    SAMPLE_SUBSCRIPTION_PLAN,
    configure_supabase_chain,
    make_supabase_response,
)

from app.services.subscription_service import SubscriptionService


class TestGetPlans:
    """Test SubscriptionService.get_plans()."""

    def test_returns_plans_from_supabase(self, mock_supabase):
        plans = [SAMPLE_SUBSCRIPTION_PLAN]
        configure_supabase_chain(mock_supabase, data=plans)
        service = SubscriptionService()
        result = service.get_plans(currency="USD")
        assert len(result) == 1
        assert result[0]["room_type"] == "us"

    def test_caches_plans(self, mock_supabase):
        plans = [SAMPLE_SUBSCRIPTION_PLAN]
        configure_supabase_chain(mock_supabase, data=plans)
        service = SubscriptionService()
        service.get_plans(currency="USD")
        service.get_plans(currency="USD")
        # Should only call supabase once due to caching
        assert mock_supabase.table.call_count == 1

    def test_returns_empty_when_no_plans(self, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        service = SubscriptionService()
        result = service.get_plans(currency="INR")
        assert result == []


class TestHasActiveSubscription:
    """Test SubscriptionService.has_active_subscription()."""

    def test_me_room_always_free(self, mock_supabase):
        service = SubscriptionService()
        assert service.has_active_subscription("any-user", "me") is True

    def test_returns_true_when_subscribed(self, mock_supabase):
        sub_data = [{"subscription_plans": {"room_type": "us"}, "status": "active"}]
        configure_supabase_chain(mock_supabase, data=sub_data)
        service = SubscriptionService()
        assert service.has_active_subscription(SAMPLE_USER["id"], "us") is True

    def test_returns_false_when_not_subscribed(self, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        service = SubscriptionService()
        assert service.has_active_subscription(SAMPLE_USER["id"], "us") is False


class TestGetUserSubscriptionStatus:
    """Test SubscriptionService.get_user_subscription_status()."""

    def test_returns_subscribed_true_with_matching_plan(self, mock_supabase):
        sub = {
            "subscription_plans": {"room_type": "coach"},
            "status": "active",
            "id": "sub-1",
        }
        configure_supabase_chain(mock_supabase, data=[sub])
        service = SubscriptionService()
        result = service.get_user_subscription_status(SAMPLE_USER["id"], "coach")
        assert result["subscribed"] is True
        assert result["subscription"]["id"] == "sub-1"

    def test_returns_subscribed_false_without_match(self, mock_supabase):
        sub = {"subscription_plans": {"room_type": "us"}, "status": "active"}
        configure_supabase_chain(mock_supabase, data=[sub])
        service = SubscriptionService()
        result = service.get_user_subscription_status(SAMPLE_USER["id"], "coach")
        assert result["subscribed"] is False


class TestGetUserSubscribedRoomTypes:
    """Test SubscriptionService.get_user_subscribed_room_types()."""

    def test_always_includes_me(self, mock_supabase):
        configure_supabase_chain(mock_supabase, data=[])
        service = SubscriptionService()
        result = service.get_user_subscribed_room_types(SAMPLE_USER["id"])
        assert "me" in result

    def test_includes_subscribed_types(self, mock_supabase):
        subs = [
            {"subscription_plans": {"room_type": "us"}},
            {"subscription_plans": {"room_type": "coach"}},
        ]
        configure_supabase_chain(mock_supabase, data=subs)
        service = SubscriptionService()
        result = service.get_user_subscribed_room_types(SAMPLE_USER["id"])
        assert set(result) == {"me", "us", "coach"}


class TestActivateSubscription:
    """Test SubscriptionService.activate_subscription()."""

    def test_inserts_subscription_record(self, mock_supabase):
        service = SubscriptionService()
        service.activate_subscription(
            user_id="user-1",
            plan_id="plan-1",
            stripe_subscription_id="sub_xxx",
            stripe_customer_id="cus_xxx",
            period_start="2025-01-01",
            period_end="2025-02-01",
        )
        mock_supabase.table.assert_called_with("subscriptions")
        mock_supabase.insert.assert_called_once()
        insert_data = mock_supabase.insert.call_args[0][0]
        assert insert_data["user_id"] == "user-1"
        assert insert_data["status"] == "active"


class TestCancelSubscription:
    """Test SubscriptionService.cancel_subscription()."""

    def test_updates_subscription_status(self, mock_supabase):
        service = SubscriptionService()
        service.cancel_subscription("sub_xxx")
        mock_supabase.table.assert_called_with("subscriptions")
        mock_supabase.update.assert_called_once()
        update_data = mock_supabase.update.call_args[0][0]
        assert update_data["status"] == "cancelled"
        assert "cancelled_at" in update_data
