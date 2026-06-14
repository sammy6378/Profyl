import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type CLVisibility = "PUBLIC" | "PRIVATE";

export type CoverLetter = {
  id: string;
  profile_id: string;
  resume_id: string;
  title: string;
  slug: string;
  visibility: CLVisibility;
  company: string;
  role: string;
  content: string;
  created_at: string;
};

export type CreateCoverLetterPayload = {
  profile_id: string;
  resume_id: string;
  title: string;
  company: string;
  role: string;
  content: string;
};

export type UpdateCoverLetterPayload = Partial<CreateCoverLetterPayload>;

export const coverletterService = {
  getCoverLetters(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<CoverLetter[]>(
      `coverletter${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getPublicCoverLetter(slug: string) {
    return getRequest<CoverLetter>(`coverletter/${slug}`);
  },

  getCoverLetter(id: string) {
    return getRequest<CoverLetter>(`coverletter/${encodeURIComponent(id)}`);
  },

  createCoverLetter(payload: CreateCoverLetterPayload) {
    return postRequest<CoverLetter, CreateCoverLetterPayload>(
      "coverletter",
      payload,
    );
  },

  updateCoverLetter(id: string, payload: UpdateCoverLetterPayload) {
    return patchRequest<CoverLetter, UpdateCoverLetterPayload>(
      `coverletter/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteCoverLetter(id: string) {
    return deleteRequest<void>(`coverletter/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useCoverLettersQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["coverletters", filter?.profileId],
    queryFn: () => coverletterService.getCoverLetters(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function usePublicCoverLetterQuery(
  slug?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["public-coverletter", slug],
    queryFn: async () => {
      if (!slug) throw new Error("Cover letter slug is required");
      return coverletterService.getPublicCoverLetter(slug);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(slug) && (options?.enabled ?? true),
  });
}

export function useCoverLetterQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["coverletter", id],
    queryFn: async () => {
      if (!id) throw new Error("Cover letter id is required");
      return coverletterService.getCoverLetter(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCoverLetterPayload) =>
      coverletterService.createCoverLetter(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coverletters"] });
    },
  });
}

export function useUpdateCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCoverLetterPayload;
    }) => coverletterService.updateCoverLetter(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["coverletters"] });
      if (data?.id)
        qc.invalidateQueries({ queryKey: ["coverletter", data.id] });
    },
  });
}

export function useDeleteCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => coverletterService.deleteCoverLetter(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coverletters"] });
    },
  });
}
