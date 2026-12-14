import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { DEMO_CREDENTIALS } from "@/data/seedUsers";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAnnounce } from "@/hooks/useAnnounce";
import { SkipLink } from "@/components/layout/SkipLink";

type DemoAccount = keyof typeof DEMO_CREDENTIALS;

const DEMO_ACCOUNTS: { key: DemoAccount; label: string }[] = [
  { key: "admin", label: "Admin" },
  { key: "user", label: "User" },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  // Re-mounts the error on every failed attempt, so the same message
  // ("Invalid email or password") is announced again.
  const [attempt, setAttempt] = useState(0);
  useDocumentTitle("Log in");
  const announce = useAnnounce();

  // Fills the form with a demo account. Focus stays on the button, so the
  // result is announced instead of being silent.
  const fillDemoAccount = (key: DemoAccount, label: string) => {
    setEmail(DEMO_CREDENTIALS[key].email);
    setPassword(DEMO_CREDENTIALS[key].password);
    setError("");
    announce(
      `${label} demo account filled in: email ${DEMO_CREDENTIALS[key].email} and password. Press Log in to continue.`,
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = login({ email, password });
    if (result.ok) {
      navigate("/dashboard");
    } else {
      setError(result.error ?? "Unable to log in.");
      setAttempt((current) => current + 1);
    }
  };

  return (
    <>
      <SkipLink />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-h-screen items-center justify-center bg-slate-50 px-4 focus:outline-none"
      >
        <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <div className="text-2xl font-semibold text-brand-600">Eventer</div>
            <h1 className="text-sm text-slate-600">Log in to your account</h1>
          </div>

          {/* Always rendered, so screen readers announce the error as soon as
              it appears. Polite (role="status"): the user has just pressed
              Log in and is waiting for it, and the app's shared announcer
              already owns the one assertive region. */}
          <div role="status" aria-atomic="true">
            {error && (
              <div
                key={attempt}
                className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <Button type="submit" className="mt-2 w-full">
              Log in
            </Button>
          </form>

          <div className="mt-6 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
            <h2 className="mb-1 font-medium text-slate-600">Demo accounts</h2>
            <ul className="flex flex-col gap-1">
              {DEMO_ACCOUNTS.map(({ key, label }) => (
                <li key={key} className="flex items-center justify-between gap-2">
                  <span>
                    {label}: {DEMO_CREDENTIALS[key].email} /{" "}
                    {DEMO_CREDENTIALS[key].password}
                  </span>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount(key, label)}
                    aria-label={`Fill in the ${label.toLowerCase()} demo account`}
                    className="shrink-0 rounded border border-brand-600 bg-white px-2 py-1 font-medium text-brand-700 hover:bg-brand-50"
                  >
                    Fill
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 text-center text-sm text-slate-600">
            No account?{" "}
            <Link
              to="/register"
              className="text-brand-700 underline hover:text-brand-600"
            >
              Create one
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
