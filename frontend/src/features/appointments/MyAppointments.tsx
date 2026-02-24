import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMyAppointments } from "../../api/appointments";

export function MyAppointments() {
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["my-appointments"],
    queryFn: getMyAppointments,
  });

  if (isLoading) return <p className="text-slate-600">Loading…</p>;

  const active = appointments.filter(
    (a) => a.status === "waiting" || a.status === "in_consultation"
  );
  const past = appointments.filter(
    (a) => a.status === "completed" || a.status === "cancelled"
  );

  return (
    <div className="space-y-6">
      <div className="app-card">
        <h1 className="mb-1 font-display text-xl">My appointments</h1>
        <p className="text-xs text-slate-400">
          See all your upcoming and past visits, and jump directly into the
          live queue view.
        </p>
      </div>

      <section className="app-card-soft">
        <h2 className="mb-3 text-sm font-semibold text-slate-200">Active</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800/70 bg-slate-950/60">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-left text-[11px] uppercase tracking-wide text-slate-500">
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Queue</th>
                <th className="p-2">Status</th>
                <th className="p-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {active.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-3 text-center text-slate-500">
                    No active appointments.
                  </td>
                </tr>
              ) : (
                active.map((a) => (
                  <tr
                    key={a.id}
                    className={`border-b border-slate-800 ${
                      a.status === "in_consultation"
                        ? "bg-sky-950/60 row-pulse"
                        : "bg-slate-900/40"
                    }`}
                  >
                    <td className="p-2 text-slate-100">{a.date}</td>
                    <td className="p-2 text-slate-100">{a.time_slot}</td>
                    <td className="p-2 font-semibold text-slate-50">
                      {a.queue_number}
                    </td>
                    <td className="p-2 capitalize text-slate-100">
                      {a.status.replace("_", " ")}
                    </td>
                    <td className="p-2 text-right">
                      <Link
                        to={`/queue/${a.doctor_id}?date=${a.date}`}
                        className="text-[11px] text-sky-300 hover:text-sky-200"
                      >
                        View queue
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="app-card-soft">
        <h2 className="mb-3 text-sm font-semibold text-slate-200">Past</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800/70 bg-slate-950/60">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-left text-[11px] uppercase tracking-wide text-slate-500">
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Queue</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {past.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-3 text-center text-slate-500">
                    No past appointments.
                  </td>
                </tr>
              ) : (
                past.map((a) => (
                  <tr key={a.id} className="border-b border-slate-800 bg-slate-900/40">
                    <td className="p-2 text-slate-100">{a.date}</td>
                    <td className="p-2 text-slate-100">{a.time_slot}</td>
                    <td className="p-2 text-slate-100">{a.queue_number}</td>
                    <td className="p-2 capitalize text-slate-100">
                      {a.status.replace("_", " ")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
