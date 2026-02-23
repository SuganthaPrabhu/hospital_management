import { Link, useNavigate } from "react-router-dom";
import type { User } from "../types";

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

export function Layout({ children, user, onLogout }: LayoutProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-sky-600 text-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-6">
              <Link to={user?.role === "admin" ? "/admin/dashboard" : "/"} className="text-lg font-semibold">
                Hospital Queue
              </Link>
              {user?.role === "patient" && (
                <>
                  <Link to="/" className="hover:underline">Home</Link>
                  <Link to="/book" className="hover:underline">Book</Link>
                  <Link to="/my-appointments" className="hover:underline">My Appointments</Link>
                  <Link to="/crowd" className="hover:underline">Crowd</Link>
                </>
              )}
              {user?.role === "admin" && (
                <>
                  <Link to="/admin/dashboard" className="hover:underline">Dashboard</Link>
                  <Link to="/admin/doctors" className="hover:underline">Doctors</Link>
                  <Link to="/admin/queue" className="hover:underline">Queue</Link>
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm">{user?.name ?? user?.email}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded bg-sky-700 px-3 py-1.5 text-sm hover:bg-sky-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
