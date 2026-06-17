import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  AuthTokens,
  ResetEmailResponse,
  SessionUser,
  SigninResponse,
  SignupResponse,
} from "@/api/services/auth.s";

type AuthStore = {
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  activationToken: string | null;
  clearActivationToken: () => void;
  clearResetToken: () => void;
  hydrateSignin: (response: SigninResponse) => void;
  isAuthenticated: boolean;
  returnTo: string | null;
  resetToken: string | null;
  setReturnTo: (path: string | null) => void;
  setActivationToken: (response: SignupResponse) => void;
  setResetToken: (response: ResetEmailResponse) => void;
  setSession: (session: { tokens: AuthTokens; user: SessionUser }) => void;
  signout: (returnTo?: string | null) => void;
  tokens: AuthTokens | null;
  user: SessionUser | null;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      hydrated: false,
      setHydrated: (v) => set({ hydrated: v }),
      activationToken: null,
      isAuthenticated: false,
      returnTo: null,
      resetToken: null,
      tokens: null,
      user: null,

      clearActivationToken: () => set({ activationToken: null }),
      clearResetToken: () => set({ resetToken: null }),
      hydrateSignin: (response) =>
        set({
          isAuthenticated: true,
          returnTo: null,
          tokens: response.tokens,
          user: response.user,
        }),
      setActivationToken: (response) =>
        set({ activationToken: response.activationToken }),
      setResetToken: (response) => set({ resetToken: response.resetToken }),
      setReturnTo: (path) => set({ returnTo: path }),
      setSession: ({ tokens, user }) =>
        set({ isAuthenticated: true, returnTo: null, tokens, user }),
      signout: (returnTo) =>
        set({
          activationToken: null,
          isAuthenticated: false,
          returnTo: returnTo ?? null,
          resetToken: null,
          tokens: null,
          user: null,
        }),
    }),
    {
      name: "profyl-auth",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        returnTo: state.returnTo,
        tokens: state.tokens,
        user: state.user,
      }),
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

export function getAccessToken() {
  return useAuthStore.getState().tokens?.access_token;
}

export function getRefreshToken() {
  return useAuthStore.getState().tokens?.refresh_token;
}

type PersistedAuthState = {
  state?: {
    tokens?: AuthTokens | null;
  };
};

export function getPersistedAccessToken() {
  if (typeof window === "undefined") {
    return undefined;
  }

  try {
    const raw = localStorage.getItem("profyl-auth");
    if (!raw) {
      return undefined;
    }

    const parsed = JSON.parse(raw) as PersistedAuthState;
    return parsed.state?.tokens?.access_token;
  } catch {
    return undefined;
  }
}
