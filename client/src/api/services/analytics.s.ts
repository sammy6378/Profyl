import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Analytics = {
  id: string;
  profile_id: string;
  resume_id: string;
  ip: string;
  user_agent: string;
  event: string;
  resume_url: string;
  viewed_at: string;
  created_at: string;
};

export type CreateAnalyticsPayload = {
  profile_id: string;
  resume_id: string;
  ip: string;
  user_agent: string;
  event: string;
  resume_url: string;
  viewed_at?: string;
};

export type UpdateAnalyticsPayload = Partial<CreateAnalyticsPayload>;

export const analyticsService = {
  getAnalytics() {
    return getRequest<Analytics[]>("analytics");
  },

  getAnalyticsItem(id: string) {
    return getRequest<Analytics>(`analytics/${encodeURIComponent(id)}`);
  },

  createAnalytics(payload: CreateAnalyticsPayload) {
    return postRequest<Analytics, CreateAnalyticsPayload>("analytics", payload);
  },

  updateAnalytics(id: string, payload: UpdateAnalyticsPayload) {
    return patchRequest<Analytics, UpdateAnalyticsPayload>(
      `analytics/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteAnalytics(id: string) {
    return deleteRequest<void>(`analytics/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useAnalyticsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: () => analyticsService.getAnalytics(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useAnalyticsItemQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["analytics", id],
    queryFn: async () => {
      if (!id) throw new Error("Analytics id is required");
      return analyticsService.getAnalyticsItem(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateAnalyticsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAnalyticsPayload) =>
      analyticsService.createAnalytics(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateAnalyticsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAnalyticsPayload;
    }) => analyticsService.updateAnalytics(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["analytics"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["analytics", data.id] });
    },
  });
}

export function useDeleteAnalyticsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => analyticsService.deleteAnalytics(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
