from app.core.supabase import supabase
from app.core import cache


class SubscriptionService:
    def get_plans(self, currency: str = "USD") -> list[dict]:
        cache_key = f"subscription_plans:{currency}"
        cached = cache.get(cache_key)
        if cached is not None:
            return cached
        result = (
            supabase.table("subscription_plans")
            .select("*")
            .eq("is_active", True)
            .eq("currency", currency)
            .execute()
        )
        cache.set(cache_key, result.data, ttl=600)
        return result.data

    def get_user_subscription_status(self, user_id: str, room_type: str) -> dict:
        result = (
            supabase.table("subscriptions")
            .select("*, subscription_plans(*)")
            .eq("user_id", user_id)
            .eq("status", "active")
            .execute()
        )
        for sub in result.data:
            if sub["subscription_plans"]["room_type"] == room_type:
                return {"subscribed": True, "subscription": sub}
        return {"subscribed": False}

    def has_active_subscription(self, user_id: str, room_type: str) -> bool:
        if room_type == "me":
            return True  # Me Room is free for all users
        status = self.get_user_subscription_status(user_id, room_type)
        return status["subscribed"]

    def get_user_subscribed_room_types(self, user_id: str) -> list[str]:
        result = (
            supabase.table("subscriptions")
            .select("*, subscription_plans(*)")
            .eq("user_id", user_id)
            .eq("status", "active")
            .execute()
        )
        types = {sub["subscription_plans"]["room_type"] for sub in result.data}
        types.add("me")  # Me Room is free for all users
        return list(types)

    def activate_subscription(
        self,
        user_id: str,
        plan_id: str,
        stripe_subscription_id: str,
        stripe_customer_id: str,
        period_start: str,
        period_end: str,
    ):
        supabase.table("subscriptions").insert(
            {
                "user_id": user_id,
                "plan_id": plan_id,
                "stripe_subscription_id": stripe_subscription_id,
                "stripe_customer_id": stripe_customer_id,
                "status": "active",
                "current_period_start": period_start,
                "current_period_end": period_end,
            }
        ).execute()

    def cancel_subscription(self, stripe_subscription_id: str):
        from datetime import datetime, timezone

        supabase.table("subscriptions").update(
            {
                "status": "cancelled",
                "cancelled_at": datetime.now(timezone.utc).isoformat(),
            }
        ).eq("stripe_subscription_id", stripe_subscription_id).execute()


subscription_service = SubscriptionService()
