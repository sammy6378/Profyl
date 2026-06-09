import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type ResumeVisibility = "PUBLIC" | "PRIVATE";

export type Resume = {
  id: string;
  profile_id: string;
  name: string;
  slug: string;
  headline: string;
  summary_override: string;
  visibility: ResumeVisibility;
  created_at: string;
  updated_at: string;
};

export type CreateResumePayload = {
  profile_id: string;
  name: string;
  slug: string;
  headline: string;
  summary_override: string;
  visibility?: ResumeVisibility;
};

export type UpdateResumePayload = Partial<CreateResumePayload>;

export const resumeService = {
  getResumes() {
    return getRequest<Resume[]>("resume");
  },

  getResume(id: string) {
    return getRequest<Resume>(`resume/${encodeURIComponent(id)}`);
  },

  createResume(payload: CreateResumePayload) {
    return postRequest<Resume, CreateResumePayload>("resume", payload);
  },

  updateResume(id: string, payload: UpdateResumePayload) {
    return patchRequest<Resume, UpdateResumePayload>(
      `resume/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteResume(id: string) {
    return deleteRequest<void>(`resume/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useResumesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["resumes"],
    queryFn: () => resumeService.getResumes(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useResumeQuery(id?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["resume", id],
    queryFn: async () => {
      if (!id) throw new Error("Resume id is required");
      return resumeService.getResume(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateResumePayload) =>
      resumeService.createResume(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}

export function useUpdateResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateResumePayload;
    }) => resumeService.updateResume(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["resumes"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["resume", data.id] });
    },
  });
}

export function useDeleteResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resumeService.deleteResume(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}
