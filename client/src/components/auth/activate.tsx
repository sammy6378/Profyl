import { type FormEvent, useState } from "react";
import { CheckCircle, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { activateSchema, type ActivateValues } from "@/utils/validation";
import { useLocation, useNavigate } from "react-router-dom";
import { authService } from "@/api/services/auth.s";

type ActivateErrors = Partial<Record<keyof ActivateValues, string>>;

function getActivateErrors(error: z.ZodError<ActivateValues>) {
  return error.issues.reduce<ActivateErrors>((errors, issue) => {
    const field = issue.path[0] as keyof ActivateValues;
    errors[field] = issue.message;
    return errors;
  }, {});
}

export function Activate() {
  const [values, setValues] = useState({
    otp: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ActivateErrors>({});
  const [isActivated, setIsActivated] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as {
    activationToken: string;
    email: string;
  } | null;

  /**
   * Get activation token from router state OR localStorage
   * (pure function, no React state needed)
   */
  function getActivationToken() {
    if (state?.activationToken) return state.activationToken;

    const stored = localStorage.getItem("profyl_activation");
    if (!stored) return null;

    try {
      return JSON.parse(stored)?.activationToken ?? null;
    } catch {
      localStorage.removeItem("profyl_activation");
      return null;
    }
  }

  const activationToken = getActivationToken();

  /**
   * Update form fields
   */
  function updateField(field: keyof ActivateValues, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /**
   * Submit handler
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = activateSchema.safeParse(values);

    if (!result.success) {
      setIsActivated(false);
      setErrors(getActivateErrors(result.error));
      return;
    }

    const token = activationToken;

    if (!token) {
      setErrors({
        otp: "Activation token is missing. Restart activation or request a new OTP.",
      });
      return;
    }

    try {
      setLoading(true);

      await authService.activate({
        activation_code: result.data.otp,
        activation_token: token,
        password: result.data.password,
      });

      setErrors({});
      setIsActivated(true);

      localStorage.removeItem("profyl_activation");

      navigate("/signin");
    } catch (error) {
      // future retry logic will go here
      setErrors({
        otp: "Activation failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="p-7">
          <div className="mb-7">
            <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-profyl-teal/10 text-profyl-teal">
              <LockKeyhole className="size-5" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              Activate account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Verify the OTP from your inbox, then create your password.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <AuthInput
              error={errors.otp}
              inputMode="numeric"
              label="OTP"
              maxLength={6}
              name="otp"
              placeholder="000000"
              value={values.otp}
              onChange={(value) => updateField("otp", value)}
            />
            <div className="relative">
              <AuthInput
                error={errors.password}
                label="Password"
                name="password"
                placeholder="Create a password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={(value) => updateField("password", value)}
              />
              <button
                type="button"
                className="absolute right-3 top-[3.35rem] text-muted-foreground"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>
            <div className="relative">
              <AuthInput
                error={errors.confirmPassword}
                label="Confirm password"
                name="confirmPassword"
                placeholder="Repeat password"
                type={showConfirmPassword ? "text" : "password"}
                value={values.confirmPassword}
                onChange={(value) => updateField("confirmPassword", value)}
              />
              <button
                type="button"
                className="absolute right-3 top-[3.35rem] text-muted-foreground"
                onClick={() => setShowConfirmPassword((current) => !current)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>

            {isActivated ? (
              <div className="flex items-center gap-2 rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
                <CheckCircle className="size-4" />
                Account activated. You can now sign in.
              </div>
            ) : null}

            <Button
              className="w-full"
              size="xl"
              type="submit"
              disabled={loading}
              variant="brand"
            >
              {loading ? "verifying" : "Verify"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

type AuthInputProps = Omit<React.ComponentProps<"input">, "onChange"> & {
  error?: string;
  label: string;
  onChange: (value: string) => void;
};

function AuthInput({ error, label, onChange, ...props }: AuthInputProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        className="mt-2 h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-profyl-violet focus:ring-3 focus:ring-profyl-violet/15"
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.currentTarget.value)}
        {...props}
      />
      {error ? (
        <span className="mt-1 block text-xs font-medium text-destructive">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export default Activate;
