// skills.service.ts
import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// New types matching the schema
export type Skill = {
  id: string;
  name: string;
};

export type ProfileSkill = {
  id: string;
  profile_id: string;
  skill_id: string;
  category: string;
  level?: string; // SkillLevel enum
  created_at: string;
  updated_at: string;
  skill?: Skill; // When joined with skill data
};

export type CreateProfileSkillPayload = {
  profile_id: string;
  skill_id: string;
  category: string;
  level?: string;
};

export type UpdateProfileSkillPayload = Partial<CreateProfileSkillPayload>;

// For skill management (creating base skills)
export type CreateSkillPayload = {
  name: string;
};

export type UpdateSkillPayload = Partial<CreateSkillPayload>;

export const skillService = {
  getProfileSkills(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

    return getRequest<ProfileSkill[]>(
      `profile-skills${params.toString() ? `?${params.toString()}` : ""}`,
    );
  },

  getProfileSkill(id: string) {
    return getRequest<ProfileSkill>(`profile-skills/${encodeURIComponent(id)}`);
  },

  createProfileSkill(payload: CreateProfileSkillPayload) {
    return postRequest<ProfileSkill, CreateProfileSkillPayload>(
      "profile-skills",
      payload,
    );
  },

  updateProfileSkill(id: string, payload: UpdateProfileSkillPayload) {
    return patchRequest<ProfileSkill, UpdateProfileSkillPayload>(
      `profile-skills/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteProfileSkill(id: string) {
    return deleteRequest<void>(`profile-skills/${encodeURIComponent(id)}`);
  },

  // Base Skill endpoints (for dropdown/autocomplete)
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

// ProfileSkill Queries & Mutations
export function useProfileSkillsQuery(options?: {
  enabled?: boolean;
  profileId?: string;
}) {
  return useQuery({
    queryKey: ["profile-skills", options?.profileId],
    queryFn: () => skillService.getProfileSkills(options?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
    select: (data) => {
      // Filter by profileId if provided
      if (options?.profileId) {
        return data.filter((ps) => ps.profile_id === options.profileId);
      }
      return data;
    },
  });
}

export function useProfileSkillQuery(
  id?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["profile-skill", id],
    queryFn: async () => {
      if (!id) throw new Error("ProfileSkill id is required");
      return skillService.getProfileSkill(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateProfileSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProfileSkillPayload) =>
      skillService.createProfileSkill(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile-skills"] });
    },
  });
}

export function useUpdateProfileSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProfileSkillPayload;
    }) => skillService.updateProfileSkill(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["profile-skills"] });
      if (data?.id)
        qc.invalidateQueries({ queryKey: ["profile-skill", data.id] });
    },
  });
}

export function useDeleteProfileSkillMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => skillService.deleteProfileSkill(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile-skills"] });
    },
  });
}

// Base Skill Queries & Mutations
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

// Utility hook to get skills with profile associations
export function useProfileSkillsWithDetails(profileId?: string) {
  const { data: profileSkills, isLoading: loadingProfile } =
    useProfileSkillsQuery({
      enabled: !!profileId,
      profileId,
    });

  const { data: allSkills, isLoading: loadingSkills } = useSkillsQuery({
    enabled: !!profileId,
  });

  const isLoading = loadingProfile || loadingSkills;

  const skillsWithDetails = profileSkills?.map((ps) => ({
    ...ps,
    skillDetails: allSkills?.find((s) => s.id === ps.skill_id),
  }));

  // Group by category
  const groupedByCategory = skillsWithDetails?.reduce(
    (acc, ps) => {
      const category = ps.category || "Uncategorized";
      if (!acc[category]) acc[category] = [];
      acc[category].push(ps);
      return acc;
    },
    {} as Record<string, typeof skillsWithDetails>,
  );

  return {
    profileSkills: skillsWithDetails,
    groupedByCategory,
    isLoading,
    count: profileSkills?.length || 0,
  };
}
