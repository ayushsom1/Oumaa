"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Plan } from "@/hooks/useSubscription";

const typeConfig: Record<
  string,
  {
    description: string;
    features: string[];
    icon: React.ReactNode;
    iconBg: string;
    iconColor: string;
  }
> = {
  me: {
    description: "A private space for personal clarity with your personal AI companion.",
    features: [
      "Private 1-on-1 AI chat",
      "Session memory (2 hours)",
      "RAG-powered responses",
      "Start a new chat anytime",
    ],
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
        />
      </svg>
    ),
    iconBg: "bg-blue-50 border-blue-100",
    iconColor: "text-blue-600",
  },
  us: {
    description:
      "A shared space for two people to communicate with AI guidance when needed.",
    features: [
      "Realtime group chat",
      "AI on @ai mention",
      "Invite a partner or friend",
      "Online presence indicators",
    ],
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
        />
      </svg>
    ),
    iconBg: "bg-emerald-50 border-emerald-100",
    iconColor: "text-emerald-600",
  },
  coach: {
    description:
      "Guided sessions with a dedicated human coach to help you reach your goals.",
    features: [
      "Human coach access",
      "Goal-based sessions",
      "Realtime messaging",
      "Personalized guidance",
    ],
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
        />
      </svg>
    ),
    iconBg: "bg-violet-50 border-violet-100",
    iconColor: "text-violet-600",
  },
};

export function PlanCard({
  plan,
  subscribed,
}: {
  plan: Plan;
  subscribed: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const config = typeConfig[plan.room_type] ?? typeConfig.me;

  async function handleCheckout() {
    setLoading(true);
    try {
      const { checkout_url } = await api.post<{ checkout_url: string }>(
        "/api/v1/subscriptions/checkout",
        { plan_id: plan.id, price_id: plan.stripe_price_id }
      );
      window.location.href = checkout_url;
    } catch {
      setLoading(false);
    }
  }

  return (
    <div
      className={`relative flex flex-col p-6 bg-white rounded-2xl border transition-all duration-200 ${
        subscribed
          ? "border-[#d4a843]/40 shadow-md ring-1 ring-[#d4a843]/20"
          : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      {subscribed && (
        <div className="absolute top-5 right-5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d4a843] bg-[#d4a843]/10 px-2.5 py-1 rounded-full border border-[#d4a843]/25">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                clipRule="evenodd"
              />
            </svg>
            Active
          </span>
        </div>
      )}

      {/* Icon */}
      <div
        className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border mb-4 ${config.iconBg} ${config.iconColor}`}
      >
        {config.icon}
      </div>

      {/* Name & description */}
      <h3 className="font-bold text-gray-900 mb-1">{plan.name}</h3>
      <p className="text-xs text-gray-500 leading-relaxed mb-4">
        {config.description}
      </p>

      {/* Price */}
      <div className="mb-5" suppressHydrationWarning>
        <span className="text-3xl font-bold text-gray-900" suppressHydrationWarning>
          {plan.price_cents === 0
            ? "Free"
            : plan.currency === "INR"
              ? `₹${(plan.price_cents / 100).toLocaleString("en-IN")}`
              : `$${(plan.price_cents / 100).toFixed(0)}`}
        </span>
        {plan.price_cents > 0 && (
          <span className="text-sm text-gray-400">/{plan.billing_interval}</span>
        )}
      </div>

      {/* Features */}
      <ul className="space-y-2 mb-6 flex-1">
        {config.features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-xs text-gray-600">
            <svg
              className="w-3.5 h-3.5 text-gray-300 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
            {f}
          </li>
        ))}
      </ul>

      {/* CTA */}
      {subscribed ? (
        <div className="px-4 py-2.5 text-center text-sm font-semibold text-[#d4a843] bg-[#d4a843]/5 border border-[#d4a843]/20 rounded-xl">
          {plan.price_cents === 0 ? "Available" : "Subscribed"}
        </div>
      ) : plan.price_cents === 0 ? (
        <div className="px-4 py-2.5 text-center text-sm font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl">
          Free — No subscription needed
        </div>
      ) : (
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="px-4 py-2.5 bg-[#111827] text-white rounded-xl text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          {loading ? "Redirecting..." : "Get started"}
        </button>
      )}
    </div>
  );
}
