import { getRequest } from "@/api/api-call";
import { useQuery } from "@tanstack/react-query";

export type SubscriptionStatus = "ACTIVE" | "CANCELED" | "EXPIRED";
export type BillingCycle = "MONTHLY" | "YEARLY";
export type Plan = "FREE" | "PRO" | "ENTERPRISE";

export type Subscription = {
  id: string;
  auth_id: string;
  plan: Plan;
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  started_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SubscriptionDashboard = {
  plan: Plan;
  status: SubscriptionStatus;
  expires_at: string | null;
  usage: {
    resumes: {
      used: number;
      limit: number;
    };
    applications: {
      used: number;
      limit: number;
    };
    coverLetters: {
      used: number;
      limit: number;
    };
  };
  features: Record<string, boolean>;
};

export const subscriptionService = {
  getDashboard() {
    return getRequest<SubscriptionDashboard>("subscription/dashboard");
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useSubscriptionDashboardQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["subscription", "dashboard"],
    queryFn: () => subscriptionService.getDashboard(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}
