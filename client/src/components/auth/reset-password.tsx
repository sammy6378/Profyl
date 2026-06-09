import { type FormEvent, useState } from "react";
import { CheckCircle, KeyRound } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/utils/validation";

type ResetPasswordErrors = Partial<Record<keyof ResetPasswordValues, string>>;

function getResetPasswordErrors(error: z.ZodError<ResetPasswordValues>) {
  return error.issues.reduce<ResetPasswordErrors>((errors, issue) => {
    const field = issue.path[0] as keyof ResetPasswordValues;
    errors[field] = issue.message;
    return errors;
  }, {});
}

export function ResetPassword() {
  const [values, setValues] = useState<ResetPasswordValues>({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [isReset, setIsReset] = useState(false);

  function updateField(field: keyof ResetPasswordValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = resetPasswordSchema.safeParse(values);

    if (!result.success) {
      setIsReset(false);
      setErrors(getResetPasswordErrors(result.error));
      return;
    }

    setErrors({});
    setIsReset(true);
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="p-7">
        <div className="mb-7">
          <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-profyl-violet/10 text-profyl-violet">
            <KeyRound className="size-5" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            Create new password
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Use the OTP from your inbox and choose a new secure password.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          {(
            [
              ["email", "Email", "email", "you@example.com", "email"],
              ["otp", "OTP", "text", "000000", "numeric"],
              ["password", "Password", "password", "New password", undefined],
              [
                "confirmPassword",
                "Confirm password",
                "password",
                "Repeat password",
                undefined,
              ],
            ] as const
          ).map(([field, label, type, placeholder, inputMode]) => (
            <label className="block" key={field}>
              <span className="text-sm font-semibold">{label}</span>
              <input
                className="mt-2 h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-profyl-violet focus:ring-3 focus:ring-profyl-violet/15"
                inputMode={inputMode}
                maxLength={field === "otp" ? 6 : undefined}
                name={field}
                placeholder={placeholder}
                type={type}
                value={values[field]}
                onChange={(event) =>
                  updateField(field, event.currentTarget.value)
                }
                aria-invalid={Boolean(errors[field])}
              />
              {errors[field] ? (
                <span className="mt-1 block text-xs font-medium text-destructive">
                  {errors[field]}
                </span>
              ) : null}
            </label>
          ))}

          {isReset ? (
            <div className="flex items-center gap-2 rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
              <CheckCircle className="size-4" />
              Password updated. You can now sign in.
            </div>
          ) : null}

          <Button className="w-full" size="xl" type="submit" variant="brand">
            Reset password
          </Button>
        </form>
      </CardContent>
    </Card>
    </div>
  );
}

export default ResetPassword;
