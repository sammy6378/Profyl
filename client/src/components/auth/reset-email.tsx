import { type FormEvent, useState } from "react";
import { ArrowRight, MailQuestion } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { resetEmailSchema, type ResetEmailValues } from "@/utils/validation";

type ResetEmailErrors = Partial<Record<keyof ResetEmailValues, string>>;

function getResetEmailErrors(error: z.ZodError<ResetEmailValues>) {
  return error.issues.reduce<ResetEmailErrors>((errors, issue) => {
    const field = issue.path[0] as keyof ResetEmailValues;
    errors[field] = issue.message;
    return errors;
  }, {});
}

export function ResetEmail() {
  const [values, setValues] = useState<ResetEmailValues>({ email: "" });
  const [errors, setErrors] = useState<ResetEmailErrors>({});
  const [sentTo, setSentTo] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = resetEmailSchema.safeParse(values);

    if (!result.success) {
      setSentTo("");
      setErrors(getResetEmailErrors(result.error));
      return;
    }

    setErrors({});
    setSentTo(result.data.email);
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="p-7">
        <div className="mb-7">
          <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-profyl-amber/10 text-profyl-amber">
            <MailQuestion className="size-5" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            Reset password
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Enter your email and we will send an OTP to reset your password.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <label className="block">
            <span className="text-sm font-semibold">Email</span>
            <input
              className="mt-2 h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-profyl-violet focus:ring-3 focus:ring-profyl-violet/15"
              inputMode="email"
              name="email"
              placeholder="you@example.com"
              type="email"
              value={values.email}
              onChange={(event) =>
                setValues({ email: event.currentTarget.value })
              }
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <span className="mt-1 block text-xs font-medium text-destructive">
                {errors.email}
              </span>
            ) : null}
          </label>

          {sentTo ? (
            <div className="rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
              Reset OTP sent to {sentTo}
            </div>
          ) : null}

          <Button className="w-full" size="xl" type="submit" variant="brand">
            Send reset OTP
            <ArrowRight data-icon="inline-end" />
          </Button>
        </form>
      </CardContent>
    </Card>
    </div>
  );
}

export default ResetEmail;
