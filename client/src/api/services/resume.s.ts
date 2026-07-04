import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Experience } from "./experience.s";
import type { Education } from "./education.s";
import type { Project } from "./projects.s";
import type { Certification } from "./certs.s";
import type { Profile } from "./profile.s";

export type ResumeVisibility = "PUBLIC" | "PRIVATE";

export type ResumeItem<T> = T & {
  id: string;
  order: number;
};

export type ResumeWithItems = Resume & {
  ResumeExperience: ResumeItem<Experience>[];
  ResumeEducation: ResumeItem<Education>[];
  ResumeProject: ResumeItem<Project>[];
  ResumeSkill: ResumeItem<{ Skill: { name: string } }>[];
  ResumeCertification: ResumeItem<Certification>[];
};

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

export type ResumeProfile = {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  social_links: Record<string, string>;
  email: string;
  location: string;
};

export type UpdateResumePayload = Partial<CreateResumePayload>;

export const resumeService = {
  getResumes(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<Resume[]>(
      `resume${params.toString() ? `?${params.toString()}` : ""}`,
    );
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

  getPublicResume(slug: string) {
    return getRequest<ResumeWithItems>(`resume/public/${slug}`);
  },

  getProfileViaResume(id: string) {
    return getRequest<Profile>(`resume/${id}/profile`);
  },

  getResumeWithItems(id: string) {
    return getRequest<ResumeWithItems>(`resume/${id}/with-items`);
  },

  updateResumeItems(
    id: string,
    payload: {
      experience?: { id: string; order: number }[];
      education?: { id: string; order: number }[];
      projects?: { id: string; order: number }[];
      skills?: { id: string; order: number }[];
      certifications?: { id: string; order: number }[];
    },
  ) {
    return patchRequest(`resume/${id}/items`, payload);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useResumesQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["resumes", filter?.profileId],
    queryFn: () => resumeService.getResumes(filter?.profileId),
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

export function usePublicResumeQuery(
  slug?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["public-resume", slug],
    queryFn: async () => {
      if (!slug) throw new Error("Resume slug is required");
      return resumeService.getPublicResume(slug);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(slug) && (options?.enabled ?? true),
  });
}

export function useResumeProfileQuery(
  resumeId?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["resume-profile", resumeId],
    queryFn: async () => {
      if (!resumeId) throw new Error("Profile id is required");
      return resumeService.getProfileViaResume(resumeId);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(resumeId) && (options?.enabled ?? true),
  });
}

export function useResumeWithItemsQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery<ResumeWithItems>({
    queryKey: ["resume", id, "with-items"],
    queryFn: async () => {
      if (!id) throw new Error("Resume id is required");
      return resumeService.getResumeWithItems(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useUpdateResumeItemsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof resumeService.updateResumeItems>[1];
    }) => resumeService.updateResumeItems(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ["resume", id, "with-items"] });
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}
