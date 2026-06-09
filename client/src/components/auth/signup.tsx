import { type FormEvent, useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { signupSchema, type SignupValues } from "@/utils/validation";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/api/services/auth.s";

type SignupErrors = Partial<Record<keyof SignupValues, string>>;

function getSignupErrors(error: z.ZodError<SignupValues>) {
  return error.issues.reduce<SignupErrors>((errors, issue) => {
    const field = issue.path[0] as keyof SignupValues;
    errors[field] = issue.message;
    return errors;
  }, {});
}

export function Signup() {
  const [values, setValues] = useState<SignupValues>({ email: "" });
  const [errors, setErrors] = useState<SignupErrors>({});
  const [loading, setLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signupSchema.safeParse(values);

    if (!result.success) {
      setSubmittedEmail("");
      setErrors(getSignupErrors(result.error));
      return;
    }

    try {
      setLoading(true);
      setErrors({});
      setSubmittedEmail(result.data.email);
      const response = await authService.signup(result.data);
      navigate("/verify-otp", {
        state: {
          email: result.data.email,
          activationToken: response.activationToken,
        },
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardContent className="p-7">
          <div className="mb-7">
            <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-profyl-violet/10 text-profyl-violet">
              <Mail className="size-5" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              Create your Profyl
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Enter your email and we will send a one-time code to activate your
              account.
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

            {submittedEmail ? (
              <div className="rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
                OTP sent to {submittedEmail}
              </div>
            ) : null}

            <Button
              className="w-full"
              size="xl"
              type="submit"
              variant="brand"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send OTP"}
              <ArrowRight data-icon="inline-end" />
            </Button>

            <div className="text-right">
              <span>
                Already signed up?{" "}
                <Link to="/signin" className="text-blue-500">
                  SignIn
                </Link>
              </span>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Signup;
