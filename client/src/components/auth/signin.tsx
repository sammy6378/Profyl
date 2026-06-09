import { type FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, Mail } from "lucide-react";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { signinSchema, type SigninValues } from "@/utils/validation";
import { authService } from "@/api/services/auth.s";
import { useAuthStore } from "@/api/store/store";

type SigninErrors = Partial<Record<keyof SigninValues, string>>;

function getSigninErrors(error: z.ZodError<SigninValues>) {
  return error.issues.reduce<SigninErrors>((errors, issue) => {
    const field = issue.path[0] as keyof SigninValues;
    errors[field] = issue.message;
    return errors;
  }, {});
}

export function Signin() {
  const [values, setValues] = useState<SigninValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<SigninErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const returnTo = useAuthStore((state) => state.returnTo);

  function updateField(field: keyof SigninValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signinSchema.safeParse(values);

    if (!result.success) {
      setMessage("");
      setErrors(getSigninErrors(result.error));
      return;
    }
    setLoading(true);
    try {
      const response = await authService.signin(result.data);
      setSession(response);
      setErrors({});
      setMessage(`Signed in as ${result.data.email}`);
      navigate(returnTo ?? "/dashboard", { replace: true });
    } catch {
      setMessage("Unable to sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 py-10">
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="p-7">
          <div className="mb-7">
            <h1 className="text-2xl font-black tracking-tight">Welcome back</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Sign in with your email and password, or continue with Google.
            </p>
          </div>

          <Button
            className="mb-5 w-full"
            size="xl"
            type="button"
            variant="outline"
            onClick={() => setMessage("Google sign in selected")}
          >
            <Mail data-icon="inline-start" />
            Continue with Google
          </Button>

          <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Email
            <span className="h-px flex-1 bg-border" />
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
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
                  updateField("email", event.currentTarget.value)
                }
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email ? (
                <span className="mt-1 block text-xs font-medium text-destructive">
                  {errors.email}
                </span>
              ) : null}
            </label>

            <label className="block">
              <span className="text-sm font-semibold">Password</span>
              <div className="relative">
                <input
                  className="mt-2 h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-profyl-violet focus:ring-3 focus:ring-profyl-violet/15"
                  name="password"
                  placeholder="Your password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={(event) =>
                    updateField("password", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.password)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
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
              {errors.password ? (
                <span className="mt-1 block text-xs font-medium text-destructive">
                  {errors.password}
                </span>
              ) : null}
            </label>

            {message ? (
              <div className="rounded-lg border border-profyl-teal/25 bg-profyl-teal/10 px-3 py-2 text-sm font-medium text-emerald-800">
                {message}
              </div>
            ) : null}

            <Button
              className="w-full"
              size="xl"
              type="submit"
              variant="brand"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              <ArrowRight data-icon="inline-end" />
            </Button>

            {/* no account */}
            <div className="text-right">
              <span>
                Don't have an account?{" "}
                <Link to="/signup" className="text-blue-500">
                  SignUp
                </Link>
              </span>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Signin;
