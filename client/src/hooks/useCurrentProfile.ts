import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";


export function useCurrentProfile() {
  const user = useAuthStore((s) => s.user);
   const at = useAuthStore((s) => s.tokens?.access_token);
  const profileQuery = useProfileByAuthIdQuery(user?.userId, {
    enabled: Boolean(user?.userId && at),
  });

  return {
    user,
    profile: profileQuery.data,
    profileId: profileQuery.data?.id,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    refetch: profileQuery.refetch,
  };
}
