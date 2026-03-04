import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Plan {
  id: string;
  name: string;
  room_type: "me" | "us" | "coach";
  price_cents: number;
  billing_interval: string;
  stripe_price_id: string;
  features: Record<string, unknown>;
}

export function usePlans() {
  return useQuery<Plan[]>({
    queryKey: ["plans"],
    queryFn: () => api.get("/api/v1/subscriptions/plans"),
  });
}

export function useSubscriptionStatus(roomType: string) {
  return useQuery<{ subscribed: boolean }>({
    queryKey: ["subscription-status", roomType],
    queryFn: () => api.get(`/api/v1/subscriptions/status/${roomType}`),
    enabled: !!roomType,
  });
}
