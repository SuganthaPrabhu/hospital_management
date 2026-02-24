import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../../api/auth";
import type { User } from "../../types";

interface RegisterPageProps {
  onLogin: (user: User, token: string) => void;
}

export function RegisterPage({ onLogin }: RegisterPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel =
    strength <= 1 ? "Weak" : strength <= 3 ? "Medium" : "Strong";
  const strengthColor =
    strength <= 1 ? "bg-red-500" : strength <= 3 ? "bg-amber-400" : "bg-emerald-400";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setError("Please accept the terms & conditions.");
      return;
    }
    setLoading(true);
    try {
      const { user, token } = await register({ name, email, phone, password });
      onLogin(user, token);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (
              err as {
                response?: { data?: { error?: { message?: string } } };
              }
            ).response?.data?.error?.message
          : "Registration failed";
      setError(message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md">
        <div className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(129,140,248,0.22),_transparent_55%)]" />
        <div className="app-card border-slate-800/70 bg-slate-950/80">
          <h1 className="mb-2 font-display text-xl">Create your account</h1>
          <p className="mb-5 text-xs text-slate-400">
            Register as a patient to start booking appointments and tracking
            queues. Admin accounts are provisioned by hospital staff.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="E.g. John Doe"
                minLength={2}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Phone number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
                placeholder="+91 98765 43210"
                minLength={7}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Role
              </label>
              <select className="input-field">
                <option value="patient">Patient</option>
                <option value="admin" disabled>
                  Admin (by hospital only)
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Create a strong password"
                minLength={6}
                required
              />
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <div className="flex flex-1 items-center gap-1">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full ${strengthColor}`}
                      style={{ width: `${(strength / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-slate-400">{strengthLabel}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
                placeholder="Repeat your password"
                minLength={6}
                required
              />
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-400">
              <input
                id="terms"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-sky-500"
              />
              <label htmlFor="terms">
                I agree to the{" "}
                <span className="text-sky-300 hover:text-sky-200">
                  terms &amp; conditions
                </span>{" "}
                and consent to receive appointment notifications.
              </label>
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
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-sky-300 hover:text-sky-200"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

