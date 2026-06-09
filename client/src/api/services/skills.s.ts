import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Skill = {
  id: string;
  name: string;
  level: string;
  created_at: string;
  updated_at: string;
};

export type CreateSkillPayload = {
  name: string;
  level: string;
};

export type UpdateSkillPayload = Partial<CreateSkillPayload>;

export const skillService = {
  getSkills() {
    return getRequest<Skill[]>("skills");
  },

  getSkill(id: string) {
    return getRequest<Skill>(`skills/${encodeURIComponent(id)}`);
  },

  createSkill(payload: CreateSkillPayload) {
    return postRequest<Skill, CreateSkillPayload>("skills", payload);
  },

  updateSkill(id: string, payload: UpdateSkillPayload) {
    return patchRequest<Skill, UpdateSkillPayload>(
      `skills/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteSkill(id: string) {
    return deleteRequest<void>(`skills/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useSkillsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["skills"],
    queryFn: () => skillService.getSkills(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useSkillQuery(id?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["skill", id],
    queryFn: async () => {
      if (!id) throw new Error("Skill id is required");
      return skillService.getSkill(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSkillPayload) =>
      skillService.createSkill(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["skills"] });
    },
  });
}

export function useUpdateSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSkillPayload;
    }) => skillService.updateSkill(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["skills"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["skill", data.id] });
    },
  });
}

export function useDeleteSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => skillService.deleteSkill(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["skills"] });
    },
  });
}
