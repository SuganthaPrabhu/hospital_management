import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const features = [
  {
    title: "Online Appointment Booking",
    description: "Reserve your hospital slot in seconds from anywhere.",
  },
  {
    title: "Real-Time Queue Tracking",
    description: "Know exactly where you are in the queue at all times.",
  },
  {
    title: "Doctor Availability Status",
    description: "View who is on duty before you book.",
  },
  {
    title: "Crowd Level Indicator",
    description: "Avoid peak times with live crowd sensing.",
  },
  {
    title: "Smart Notifications",
    description: "Get reminders for upcoming visits and status changes.",
  },
  {
    title: "Admin Dashboard Control",
    description: "Staff get a single view of queues across departments.",
  },
];

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const primaryCta = isAuthenticated
    ? user?.role === "admin"
      ? "/admin/dashboard"
      : "/dashboard"
    : "/login";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 bg-animated text-slate-50">
      {/* Navbar */}
      <header className="nav-glass">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-teal-400 to-violet-500 shadow-lg shadow-sky-500/40">
              <span className="text-sm font-semibold text-slate-950">HQ</span>
            </div>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold tracking-tight">
                Hospital Queue
              </p>
              <p className="text-xs text-slate-400">
                Smart patient flow system
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#hero" className="hover:text-primary transition">
              Home
            </a>
            <a href="#doctors" className="hover:text-primary transition">
              Doctors
            </a>
            <a href="#status" className="hover:text-primary transition">
              Queue Status
            </a>
            <Link to="/login" className="hover:text-primary transition">
              Login
            </Link>
            <Link to="/register" className="hover:text-primary transition">
              Register
            </Link>
            <Link
              to={primaryCta}
              className="btn-primary text-xs px-5 py-2"
            >
              Book Appointment
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <section
          id="hero"
          className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16"
        >
          <div className="space-y-6">
            <p className="inline-flex items-center rounded-full bg-slate-900/70 px-3 py-1 text-xs font-medium text-sky-300 ring-1 ring-sky-500/40">
              Live, smart, contactless queue management
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
              Smart Hospital Queue Management System
            </h1>
            <p className="max-w-xl text-sm text-slate-300 sm:text-base">
              Book appointments, track live queue status, and avoid long
              waiting lines. Give your patients a smooth, transparent
              hospital experience.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={primaryCta}
                className="btn-primary px-6 py-2.5 text-sm"
              >
                Book Now
              </Link>
              <Link
                to={isAuthenticated ? "/queue/doctor-id" : "/login"}
                className="btn-ghost px-6 py-2.5 text-sm"
              >
                Check Queue
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Reduce average wait time</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                <span>Live queue transparency</span>
              </div>
            </div>
          </div>

          {/* Right illustration */}
          <div className="relative">
            <div className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.2),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(129,140,248,0.18),_transparent_55%)]" />
            <div className="app-card h-full">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-200">
                  Live Outpatient Queue
                </p>
                <span className="badge-soft">Real-time</span>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-slate-900/70 p-3">
                  <div>
                    <p className="text-[11px] text-slate-400">
                      Now Serving
                    </p>
                    <p className="text-lg font-semibold text-sky-400">
                      Token 23
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-400">
                      Next in line
                    </p>
                    <p className="font-medium text-slate-100">24, 25</p>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/60 p-3">
                  <p className="mb-2 text-[11px] text-slate-400">
                    Overall queue load
                  </p>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-violet-500" />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    18 patients waiting • Est. 35 mins
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <div className="app-card-soft">
                    <p className="text-[11px] text-slate-400">Dr. Kumar</p>
                    <p className="text-sm font-medium">Cardiology</p>
                    <p className="mt-1 text-[11px] text-emerald-400">
                      ● Available
                    </p>
                  </div>
                  <div className="app-card-soft">
                    <p className="text-[11px] text-slate-400">Today</p>
                    <p className="text-sm font-medium">82 Patients</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Avg wait 18 mins
                    </p>
                  </div>
                  <div className="app-card-soft">
                    <p className="text-[11px] text-slate-400">Crowd</p>
                    <p className="text-sm font-medium text-amber-300">
                      Medium
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      OPD, Cardio busy
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="doctors" className="mt-16 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl">Why hospitals love it</h2>
              <p className="mt-1 text-sm text-slate-400">
                Designed for high-traffic OPDs with patient-first experience.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <article
                key={f.title}
                className="app-card-soft group flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-1 hover:shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-teal-400 to-violet-500 text-slate-950 shadow-md shadow-sky-500/40">
                  <span className="text-xs font-semibold">
                    {f.title.split(" ")[0]}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-50">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-400">{f.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mt-16 space-y-6">
          <h2 className="font-display text-2xl">How it works</h2>
          <div className="app-card-soft">
            <div className="relative flex items-center justify-between gap-4">
              {[
                "Register / Login",
                "Select Doctor & Time",
                "Track Your Queue Live",
              ].map((step, idx) => (
                <div key={step} className="flex-1 text-center">
                  <div className="relative flex items-center justify-center">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 ring-2 ring-sky-500/60">
                      <span className="text-xs font-semibold text-sky-300">
                        {idx + 1}
                      </span>
                    </div>
                    {idx < 2 && (
                      <div className="absolute left-1/2 top-1/2 -z-10 h-px w-full -translate-y-1/2 bg-gradient-to-r from-sky-500/50 via-sky-500/20 to-transparent" />
                    )}
                  </div>
                  <p className="mt-3 text-xs font-medium text-slate-200">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live status preview */}
        <section id="status" className="mt-16 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Live status preview</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                name: "Dr. Kumar",
                dept: "Cardiology",
                status: "Low",
                queue: 8,
                wait: "25 mins",
              },
              {
                name: "Dr. Meera",
                dept: "Orthopedics",
                status: "Medium",
                queue: 14,
                wait: "40 mins",
              },
              {
                name: "Dr. Ahmed",
                dept: "General Medicine",
                status: "High",
                queue: 23,
                wait: "60+ mins",
              },
            ].map((d) => {
              const color =
                d.status === "Low"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : d.status === "Medium"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-red-500/15 text-red-300";
              return (
                <article key={d.name} className="app-card-soft space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-50">
                      {d.name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${color}`}
                    >
                      {d.status} crowd
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{d.dept}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-300">
                    <p>Queue: {d.queue} patients</p>
                    <p>Est. wait: {d.wait}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 bg-slate-950/90 py-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Hospital Queue. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#how" className="hover:text-slate-300">
              How it works
            </a>
            <Link to="/login" className="hover:text-slate-300">
              Staff login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

