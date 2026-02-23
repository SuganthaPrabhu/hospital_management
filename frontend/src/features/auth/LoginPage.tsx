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
  const [adminMode, setAdminMode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? (adminMode ? "/admin/dashboard" : "/");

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
      const message = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        : "Login failed";
      setError(message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-md">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">
        {adminMode ? "Admin Login" : "Patient Login"}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            required
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="admin"
            checked={adminMode}
            onChange={(e) => setAdminMode(e.target.checked)}
          />
          <label htmlFor="admin" className="text-sm">Login as Admin</label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-sky-600 py-2 text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Don&apos;t have an account? <Link to="/register" className="text-sky-600 hover:underline">Register</Link>
      </p>
    </div>
  );
}
