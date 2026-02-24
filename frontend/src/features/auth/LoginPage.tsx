import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { login, adminLogin } from "../../api/auth";
import type { User } from "../../types";

interface LoginPageProps {
  onLogin: (user: User, token: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ??
    (adminMode ? "/admin/dashboard" : "/dashboard");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fn = adminMode ? adminLogin : login;
      const { user, token } = await fn({ email, password });
      onLogin(user, token);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (
              err as {
                response?: { data?: { error?: { message?: string } } };
              }
            ).response?.data?.error?.message
          : "Login failed";
      setError(message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md">
        <div className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(129,140,248,0.22),_transparent_55%)]" />
        <div className="app-card border-slate-800/70 bg-slate-950/80">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-teal-400 to-violet-500 text-slate-950 shadow-lg shadow-sky-500/40">
                <span className="text-sm font-semibold">HQ</span>
              </div>
              <div className="leading-tight">
                <p className="font-display text-sm font-semibold text-slate-50">
                  Hospital Queue
                </p>
                <p className="text-[11px] text-slate-400">
                  Patient &amp; admin sign-in
                </p>
              </div>
            </div>
          </div>

          <h1 className="mb-2 font-display text-xl">
            {adminMode ? "Admin Login" : "Patient Login"}
          </h1>
          <p className="mb-5 text-xs text-slate-400">
            Enter your credentials to access the queue management system.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
                  @
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-8"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2 flex items-center rounded-full px-2 text-[11px] text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdminMode((v) => !v)}
                  className={`flex h-6 w-11 items-center rounded-full border border-slate-700 bg-slate-900 px-0.5 transition ${
                    adminMode ? "border-sky-500 bg-sky-500/20" : ""
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-slate-500 transition-transform ${
                      adminMode ? "translate-x-5 bg-sky-400" : ""
                    }`}
                  />
                </button>
                <span>Login as admin</span>
              </div>
              <button
                type="button"
                className="text-[11px] text-sky-300 hover:text-sky-200"
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <p className="rounded-md border border-red-500/40 bg-red-500/5 px-3 py-2 text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full justify-center rounded-full bg-gradient-to-r from-sky-400 via-teal-400 to-violet-500 text-sm font-medium text-slate-950 shadow-lg shadow-sky-500/40 hover:from-sky-500 hover:via-teal-400 hover:to-violet-500 disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="mt-5 flex items-center gap-3 text-[11px] text-slate-500">
            <span className="h-px flex-1 bg-slate-800" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-slate-800" />
          </div>

          <button
            type="button"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-500"
          >
            <span className="h-4 w-4 rounded-full bg-slate-300" />
            Continue with Google
          </button>

          <p className="mt-4 text-center text-xs text-slate-400">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-sky-300 hover:text-sky-200"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

