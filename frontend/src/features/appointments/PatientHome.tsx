import { Link } from "react-router-dom";

export function PatientHome() {
  return (
    <div className="grid gap-6 md:grid-cols-[220px,1fr]">
      {/* Sidebar */}
      <aside className="app-card-soft flex flex-col gap-2 border-slate-800/70 bg-slate-950/70">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Patient menu
        </p>
        <NavItem to="/dashboard" label="Dashboard" />
        <NavItem to="/book" label="Book appointment" />
        <NavItem to="/my-appointments" label="My appointments" />
        <NavItem to="/crowd" label="Live crowd status" />
      </aside>

      {/* Main content */}
      <section className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Upcoming visit" value="None scheduled" />
          <StatCard label="Current queue" value="—" />
          <StatCard label="Avg. wait today" value="—" />
          <StatCard label="Notifications" value="0 unread" />
        </div>

        <div className="app-card">
          <h1 className="mb-2 font-display text-xl">
            Welcome to your patient hub
          </h1>
          <p className="mb-4 text-sm text-slate-300">
            From here you can book a new appointment, track your queue
            position in real-time, and review your visit history.
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/book" className="btn-primary px-5 py-2">
              Book appointment
            </Link>
            <Link to="/my-appointments" className="btn-ghost px-5 py-2">
              View my appointments
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

interface NavItemProps {
  to: string;
  label: string;
}

function NavItem({ to, label }: NavItemProps) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-slate-800/80 hover:text-sky-300"
    >
      <span>{label}</span>
      <span className="text-[10px] text-slate-500">›</span>
    </Link>
  );
}

interface StatCardProps {
  label: string;
  value: string;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="stat-tile">
      <p className="stat-label">{label}</p>
      <p className="stat-value text-base">{value}</p>
    </div>
  );
}

