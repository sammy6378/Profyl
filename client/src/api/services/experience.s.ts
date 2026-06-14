import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Experience = {
  id: string;
  profile_id: string;
  company_name: string;
  position: string;
  start_date: string;
  end_date: string | null;
  description: string;
  created_at: string;
  updated_at: string;
};

export type CreateExperiencePayload = {
  profile_id: string;
  company_name: string;
  position: string;
  start_date: string;
  end_date?: string | null;
  description: string;
};

export type UpdateExperiencePayload = Partial<CreateExperiencePayload>;

export const experienceService = {
  getExperience(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<Experience[]>(
      `experience${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getExperienceItem(id: string) {
    return getRequest<Experience>(`experience/${encodeURIComponent(id)}`);
  },

  createExperience(payload: CreateExperiencePayload) {
    return postRequest<Experience, CreateExperiencePayload>(
      "experience",
      payload,
    );
  },

  updateExperience(id: string, payload: UpdateExperiencePayload) {
    return patchRequest<Experience, UpdateExperiencePayload>(
      `experience/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteExperience(id: string) {
    return deleteRequest<void>(`experience/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useExperienceQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["experience", filter?.profileId],
    queryFn: () => experienceService.getExperience(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useExperienceItemQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["experience", id],
    queryFn: async () => {
      if (!id) throw new Error("Experience id is required");
      return experienceService.getExperienceItem(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateExperienceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExperiencePayload) =>
      experienceService.createExperience(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["experience"] });
    },
  });
}

export function useUpdateExperienceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateExperiencePayload;
    }) => experienceService.updateExperience(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["experience"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["experience", data.id] });
    },
  });
}

export function useDeleteExperienceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => experienceService.deleteExperience(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["experience"] });
    },
  });
}
