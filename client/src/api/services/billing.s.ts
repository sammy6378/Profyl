import {
  getRequest,
  postRequest,
} from "@/api/api-call";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Plan = "FREE" | "PRO" | "ENTERPRISE";
export type PaymentProvider = "MPESA" | "STRIPE";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
export type BillingCycle = "MONTHLY" | "YEARLY";

export type Payment = {
  id: string;
  auth_id: string;
  subscription_id: string | null;
  provider: PaymentProvider;
  provider_reference: string | null;
  amount: string;
  currency: string;
  plan: Plan;
  status: PaymentStatus;
  merchant_reference: string | null;
  phone_number: string | null;
  checkout_request_id: string | null;
  receipt_number: string | null;
  transaction_date: string | null;
  created_at: string;
};

export type Subscription = {
  id: string;
  auth_id: string;
  plan: Plan;
  status: "ACTIVE" | "CANCELED" | "EXPIRED";
  billing_cycle: BillingCycle;
  started_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CheckoutPayload = {
  plan: Plan;
  provider: PaymentProvider;
  couponCode?: string;
  phoneNumber?: string;
};

export type CheckoutResponse = {
  payment_id: string;
  provider_reference?: string;
  client_secret?: string;
  checkout_request_id?: string;
  response_code?: string;
};

export type ValidateCouponPayload = {
  code: string;
  plan?: Plan;
};

export type Coupon = {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  first_time_only: boolean;
  allowed_plan: Plan | null;
  active: boolean;
  max_redemptions: number | null;
  redemption_count: number;
  expires_at: string | null;
  created_at: string;
};

export type ValidateCouponResponse = Coupon;

export const billingService = {
  checkout(payload: CheckoutPayload) {
    return postRequest<CheckoutResponse, CheckoutPayload>(
      "billing/checkout",
      payload,
    );
  },

  validateCoupon(payload: ValidateCouponPayload) {
    return postRequest<ValidateCouponResponse, ValidateCouponPayload>(
      "billing/validate-coupon",
      payload,
    );
  },

  getPaymentHistory() {
    return getRequest<Payment[]>("billing/history");
  },

  getSubscription() {
    return getRequest<Subscription | null>("billing/subscription");
  },

  cancelSubscription() {
    return postRequest<Subscription, Record<string, never>>(
      "billing/cancel",
      {},
    );
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function usePaymentHistoryQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["billing", "history"],
    queryFn: () => billingService.getPaymentHistory(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useBillingSubscriptionQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["billing", "subscription"],
    queryFn: () => billingService.getSubscription(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useCheckoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CheckoutPayload) => billingService.checkout(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["billing", "history"] });
      qc.invalidateQueries({ queryKey: ["billing", "subscription"] });
      qc.invalidateQueries({ queryKey: ["subscription", "dashboard"] });
    },
  });
}

export function useValidateCouponMutation() {
  return useMutation({
    mutationFn: (payload: ValidateCouponPayload) =>
      billingService.validateCoupon(payload),
  });
}

export function useCancelSubscriptionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => billingService.cancelSubscription(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["billing", "subscription"] });
      qc.invalidateQueries({ queryKey: ["subscription", "dashboard"] });
    },
  });
}
