import {
  ApiError,
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/store";

export type Profile = {
  id: string;
  auth_id: string;
  first_name: string;
  last_name: string;
  title: string;
  phone: string;
  location: string;
  bio: string;
  avatar_url: string;
  social_links: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type CreateProfilePayload = {
  auth_id: string;
  first_name: string;
  last_name: string;
  title: string;
  phone: string;
  location: string;
  bio?: string;
  avatar_url?: string;
  social_links?: Record<string, unknown> | null;
};

export type UpdateProfilePayload = Partial<CreateProfilePayload>;

export const profileService = {
  
  getProfiles() {
    return getRequest<Profile[]>("profiles");
  },

  getProfile(id: string) {
    return getRequest<Profile>(`profiles/${encodeURIComponent(id)}`);
  },

  createProfile(payload: CreateProfilePayload) {
    return postRequest<Profile, CreateProfilePayload>("profiles", payload);
  },

  updateProfile(id: string, payload: UpdateProfilePayload) {
    return patchRequest<Profile, UpdateProfilePayload>(
      `profiles/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteProfile(id: string) {
    return deleteRequest<void>(`profiles/${encodeURIComponent(id)}`);
  },

  getProfileByAuthId(authId: string, token?: string) {
    return getRequest<Profile>(`profiles/auth/${encodeURIComponent(authId)}`, {token});
  },
};

/* ---------- React Query hooks (TanStack v5) ---------- */

const DEFAULT_STALE = 1000 * 60; // 1 minute
const DEFAULT_GC = 1000 * 60 * 5; // 5 minutes

export function useProfilesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["profiles"],
    queryFn: () => profileService.getProfiles(),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useProfileQuery(id?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["profile", id],
    queryFn: async () => {
      if (!id) throw new Error("Profile id is required");
      return profileService.getProfile(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProfilePayload) =>
      profileService.createProfile(payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["profiles"] });
      qc.invalidateQueries({ queryKey: ["profile", "auth"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["profile", data.id] });
    },
  });
}

export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProfilePayload;
    }) => profileService.updateProfile(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["profiles"] });
      qc.invalidateQueries({ queryKey: ["profile", "auth"] });
      if (data?.id) {
        qc.invalidateQueries({ queryKey: ["profile", data.id] });
        qc.invalidateQueries({ queryKey: ["profile", "auth", data.auth_id] });
      }
    },
  });
}

export function useProfileByAuthIdQuery(
  authId?: string,
  options?: { enabled?: boolean },
) {

  const token = useAuthStore((s) => s.tokens?.access_token);
  return useQuery<Profile | null>({
    queryKey: ["profile", "auth", authId],

    queryFn: async () => {
      if (!authId) return null;

      try {
        const profile = await profileService.getProfileByAuthId(authId, token);

        // 🔥 IMPORTANT: normalize undefined → null
        return profile ?? null;
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },

    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(authId) && (options?.enabled ?? true),
  });
}

export function useDeleteProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileService.deleteProfile(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
}
