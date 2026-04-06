"use client";

import { usePlans, useSubscriptionStatus } from "@/hooks/useSubscription";
import { PlanCard } from "@/components/subscriptions/PlanCard";

export default function SubscriptionsPage() {
  const { data: plans, isLoading, error } = usePlans();
  const meStatus = useSubscriptionStatus("me");
  const usStatus = useSubscriptionStatus("us");
  const coachStatus = useSubscriptionStatus("coach");

  const statusMap: Record<string, boolean> = {
    me: meStatus.data?.subscribed ?? false,
    us: usStatus.data?.subscribed ?? false,
    coach: coachStatus.data?.subscribed ?? false,
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <svg
          className="w-4 h-4 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        Loading plans...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-red-500 mb-3">
          Unable to load subscription plans. Please try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 text-sm font-medium bg-[#111827] text-white rounded-xl hover:bg-gray-800 transition-colors"
        >
          Reload
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Plans
        </p>
        <h1 className="text-2xl font-serif text-gray-900">Subscriptions</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          Unlock a room type to begin your journey.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans?.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            subscribed={statusMap[plan.room_type]}
          />
        ))}
      </div>

      {plans?.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-sm text-gray-400">No plans available at this time.</p>
        </div>
      )}
    </div>
  );
}
