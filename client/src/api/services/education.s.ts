import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Education = {
  id: string;
  profile_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateEducationPayload = {
  profile_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date?: string | null;
};

export type UpdateEducationPayload = Partial<CreateEducationPayload>;

export const educationService = {
  getEducation(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<Education[]>(
      `education${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getEducationItem(id: string) {
    return getRequest<Education>(`education/${encodeURIComponent(id)}`);
  },

  createEducation(payload: CreateEducationPayload) {
    return postRequest<Education, CreateEducationPayload>("education", payload);
  },

  updateEducation(id: string, payload: UpdateEducationPayload) {
    return patchRequest<Education, UpdateEducationPayload>(
      `education/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteEducation(id: string) {
    return deleteRequest<void>(`education/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useEducationQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["education", filter?.profileId],
    queryFn: () => educationService.getEducation(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useEducationItemQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["education", id],
    queryFn: async () => {
      if (!id) throw new Error("Education id is required");
      return educationService.getEducationItem(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateEducationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEducationPayload) =>
      educationService.createEducation(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["education"] });
    },
  });
}

export function useUpdateEducationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEducationPayload;
    }) => educationService.updateEducation(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["education"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["education", data.id] });
    },
  });
}

export function useDeleteEducationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationService.deleteEducation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["education"] });
    },
  });
}
