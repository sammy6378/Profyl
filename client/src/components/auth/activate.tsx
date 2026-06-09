import { type FormEvent, useState } from "react";
import { CheckCircle, LockKeyhole } from "lucide-react";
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
  const [errors, setErrors] = useState<ActivateErrors>({});
  const [isActivated, setIsActivated] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as {
    activationToken: string;
    email: string;
  } | null;
  const activationToken = state?.activationToken;

  function updateField(field: keyof ActivateValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = activateSchema.safeParse(values);

    if (!result.success) {
      setIsActivated(false);
      setErrors(getActivateErrors(result.error));
      return;
    }

    if (!activationToken) return;

    await authService.activate({
      activation_code: result.data.otp,
      activation_token: activationToken,
      password: result.data.password,
    });

    setErrors({});
    setIsActivated(true);
    // navigate on dashboard or signin
    navigate("/signin");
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
            {/* <AuthInput
            error={errors.email}
            inputMode="email"
            label="Email"
            name="email"
            placeholder="you@example.com"
            type="email"
            value={values.email}
            onChange={(value) => updateField("email", value)}
          /> */}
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
            <AuthInput
              error={errors.password}
              label="Password"
              name="password"
              placeholder="Create a password"
              type="password"
              value={values.password}
              onChange={(value) => updateField("password", value)}
            />
            <AuthInput
              error={errors.confirmPassword}
              label="Confirm password"
              name="confirmPassword"
              placeholder="Repeat password"
              type="password"
              value={values.confirmPassword}
              onChange={(value) => updateField("confirmPassword", value)}
            />

            {isActivated ? (
              <div className="flex items-center gap-2 rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
                <CheckCircle className="size-4" />
                Account activated. You can now sign in.
              </div>
            ) : null}

            <Button className="w-full" size="xl" type="submit" variant="brand">
              Activate and save password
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
