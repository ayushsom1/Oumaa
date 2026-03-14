import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useCurrency } from "@/hooks/useCurrency";

export interface Plan {
  id: string;
  name: string;
  room_type: "me" | "us" | "coach";
  price_cents: number;
  billing_interval: string;
  stripe_price_id: string;
  currency: string;
  features: Record<string, unknown>;
}

export function usePlans() {
  const { currencyInfo, loading: currencyLoading } = useCurrency();

  return useQuery<Plan[]>({
    queryKey: ["plans", currencyInfo.currency],
    queryFn: () =>
      api.get(`/api/v1/subscriptions/plans?currency=${currencyInfo.currency}`),
    enabled: !currencyLoading,
  });
}

export function useSubscriptionStatus(roomType: string) {
  return useQuery<{ subscribed: boolean }>({
    queryKey: ["subscription-status", roomType],
    queryFn: () => api.get(`/api/v1/subscriptions/status/${roomType}`),
    enabled: !!roomType,
  });
}
