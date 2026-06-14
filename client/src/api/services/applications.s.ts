import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type ApplicationStatus =
  | "DRAFT"
  | "APPLIED"
  | "REVIEWING"
  | "INTERVIEW"
  | "OFFER"
  | "REJECTED";

export type Application = {
  id: string;
  profile_id: string;
  resume_id: string;
  cover_letter_id: string;
  company: string;
  role: string;
  source: string;
  job_url:  string;
  location : string;
  status: ApplicationStatus;
  notes: string;
  applied_at: string;
  last_viewed_at: string;
  created_at: string;
  updated_at: string;
};

export type CreateApplicationPayload = {
  profile_id: string;
  resume_id: string;
  cover_letter_id: string;
  company: string;
  role: string;
  status?: ApplicationStatus;
  source?: string;
  job_url?: string;
  location?: string;
  notes?: string;
  applied_at?: string;
  last_viewed_at?: string;
};

export type UpdateApplicationPayload = Partial<CreateApplicationPayload>;

export const applicationService = {
  getApplications(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<Application[]>(
      `applications${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getApplication(id: string) {
    return getRequest<Application>(`applications/${encodeURIComponent(id)}`);
  },

  createApplication(payload: CreateApplicationPayload) {
    return postRequest<Application, CreateApplicationPayload>(
      "applications",
      payload,
    );
  },

  updateApplication(id: string, payload: UpdateApplicationPayload) {
    return patchRequest<Application, UpdateApplicationPayload>(
      `applications/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteApplication(id: string) {
    return deleteRequest<void>(`applications/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useApplicationsQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["applications", filter?.profileId],
    queryFn: () => applicationService.getApplications(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useApplicationQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["application", id],
    queryFn: async () => {
      if (!id) throw new Error("Application id is required");
      return applicationService.getApplication(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateApplicationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateApplicationPayload) =>
      applicationService.createApplication(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applications"] });
    },
  });
}

export function useUpdateApplicationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateApplicationPayload;
    }) => applicationService.updateApplication(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["applications"] });
      if (data?.id)
        qc.invalidateQueries({ queryKey: ["application", data.id] });
    },
  });
}

export function useDeleteApplicationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => applicationService.deleteApplication(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["applications"] });
    },
  });
}
