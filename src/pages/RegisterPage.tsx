import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { RegisterInput } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { validateRegister, type ValidationErrors } from "@/lib/validation";
import { focusFirstInvalid } from "@/lib/focus";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { SkipLink } from "@/components/layout/SkipLink";

const EMPTY_FORM: RegisterInput = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  isAdmin: false,
};

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<RegisterInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors<RegisterInput>>({});
  const [formError, setFormError] = useState("");
  // Re-mounts the form error on every failed attempt so it is announced again.
  const [attempt, setAttempt] = useState(0);
  useDocumentTitle("Create account");

  const update = <K extends keyof RegisterInput>(
    key: K,
    value: RegisterInput[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateRegister(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      focusFirstInvalid(event.currentTarget as HTMLFormElement);
      return;
    }
    const result = register(form);
    if (result.ok) {
      navigate("/dashboard");
    } else {
      setFormError(result.error ?? "Unable to create the account.");
      setAttempt((current) => current + 1);
    }
  };

  return (
    <>
      <SkipLink />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 focus:outline-none"
      >
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold text-brand-600">
              Create your account
            </h1>
            <div className="text-sm text-slate-600">
              Join Eventer in a few seconds
            </div>
          </div>

          {/* Polite (role="status"): the app's shared announcer already owns
              the one assertive region on the page. */}
          <div role="status" aria-atomic="true">
            {formError && (
              <div
                key={attempt}
                className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {formError}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <TextField
              label="Full name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
              error={errors.name}
            />

            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              error={errors.password}
            />
            <TextField
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              placeholder="Repeat your password"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.isAdmin}
                onChange={(e) => update("isAdmin", e.target.checked)}
              />
              <span>Register as an administrator</span>
            </label>

            <Button type="submit" className="mt-2 w-full">
              Create account
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-brand-700 underline hover:text-brand-600"
            >
              Log in
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
