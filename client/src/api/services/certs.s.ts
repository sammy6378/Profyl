import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Certification = {
  id: string;
  profile_id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_url: string;
  created_at: string;
  updated_at: string;
};

export type CreateCertificationPayload = {
  profile_id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_url: string;
};

export type UpdateCertificationPayload = Partial<CreateCertificationPayload>;

export const certificationService = {
  getCertifications(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<Certification[]>(
      `certification${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getCertification(id: string) {
    return getRequest<Certification>(`certification/${encodeURIComponent(id)}`);
  },

  createCertification(payload: CreateCertificationPayload) {
    return postRequest<Certification, CreateCertificationPayload>(
      "certification",
      payload,
    );
  },

  updateCertification(id: string, payload: UpdateCertificationPayload) {
    return patchRequest<Certification, UpdateCertificationPayload>(
      `certification/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteCertification(id: string) {
    return deleteRequest<void>(`certification/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useCertificationsQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["certifications", filter?.profileId],
    queryFn: () => certificationService.getCertifications(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useCertificationQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["certification", id],
    queryFn: async () => {
      if (!id) throw new Error("Certification id is required");
      return certificationService.getCertification(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateCertificationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCertificationPayload) =>
      certificationService.createCertification(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["certifications"] });
    },
  });
}

export function useUpdateCertificationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCertificationPayload;
    }) => certificationService.updateCertification(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["certifications"] });
      if (data?.id)
        qc.invalidateQueries({ queryKey: ["certification", data.id] });
    },
  });
}

export function useDeleteCertificationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => certificationService.deleteCertification(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["certifications"] });
    },
  });
}
