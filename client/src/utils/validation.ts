import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .toLowerCase();

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password needs at least one uppercase letter")
  .regex(/[a-z]/, "Password needs at least one lowercase letter")
  .regex(/[0-9]/, "Password needs at least one number");

const otp = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6 digit code sent to your email");

export const signupSchema = z.object({
  email,
});

export const activateSchema = z
  .object({
    otp,
    password,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const signinSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const resetEmailSchema = z.object({
  email,
});

export const resetPasswordSchema = z
  .object({
    email,
    otp,
    password,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupValues = z.infer<typeof signupSchema>;
export type ActivateValues = z.infer<typeof activateSchema>;
export type SigninValues = z.infer<typeof signinSchema>;
export type ResetEmailValues = z.infer<typeof resetEmailSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
