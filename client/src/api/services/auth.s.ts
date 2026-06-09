import { postRequest } from "@/api/api-call";

export type AuthRole = "ADMIN" | "USER" | string;

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

export type SessionUser = {
  email: string;
  role: AuthRole;
  userId: string;
};

export type AuthEntity = {
  email: string;
  id: string;
  role: AuthRole;
  [key: string]: unknown;
};

export type SignupPayload = {
  email: string;
  role?: AuthRole;
};

export type SignupResponse = {
  activationToken: string;
  message: string;
};

export type ActivatePayload = {
  activation_code: string;
  activation_token: string;
  password: string;
};

export type ActivateResponse = {
  message: string;
  user: AuthEntity;
};

export type SigninPayload = {
  email: string;
  password: string;
};

export type SigninResponse = {
  tokens: AuthTokens;
  user: SessionUser;
};

export type SignoutResponse = {
  message: string;
};

export type ChangePasswordPayload = {
  newPassword: string;
  oldPassword: string;
};

export type ChangePasswordResponse = {
  message: string;
};

export type ResetEmailPayload = {
  email: string;
};

export type ResetEmailResponse = {
  message: string;
  resetToken: string;
};

export type ResetPasswordPayload = {
  newPassword: string;
};

export type ResetPasswordResponse = {
  message: string;
};

export const authService = {
  signup(payload: SignupPayload) {
    return postRequest<SignupResponse, SignupPayload>("auth/signup", payload);
  },

  activate(payload: ActivatePayload) {
    return postRequest<ActivateResponse, ActivatePayload>(
      "auth/activate",
      payload,
    );
  },

  signin(payload: SigninPayload) {
    return postRequest<SigninResponse, SigninPayload>("auth/signin", payload);
  },

  signout(userId: string, accessToken?: string) {
    return postRequest<SignoutResponse, Record<string, never>>(
      `auth/signout/${encodeURIComponent(userId)}`,
      {},
      { token: accessToken },
    );
  },

  changePassword(
    userId: string,
    payload: ChangePasswordPayload,
    accessToken?: string,
  ) {
    return postRequest<ChangePasswordResponse, ChangePasswordPayload>(
      `auth/change-password/${encodeURIComponent(userId)}`,
      payload,
      { token: accessToken },
    );
  },

  resetEmail(payload: ResetEmailPayload) {
    return postRequest<ResetEmailResponse, ResetEmailPayload>(
      "auth/reset-email",
      payload,
    );
  },

  resetPassword(token: string, payload: ResetPasswordPayload) {
    return postRequest<ResetPasswordResponse, ResetPasswordPayload>(
      `auth/reset-password/${encodeURIComponent(token)}`,
      payload,
    );
  },
};
