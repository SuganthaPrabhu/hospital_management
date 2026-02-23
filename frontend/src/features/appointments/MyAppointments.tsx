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
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">My Appointments</h1>

      <h2 className="mb-2 font-medium text-slate-700">Active</h2>
      <div className="mb-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Date</th>
              <th className="p-2">Time</th>
              <th className="p-2">Queue #</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {active.length === 0 ? (
              <tr><td colSpan={5} className="p-2 text-slate-500">No active appointments.</td></tr>
            ) : (
              active.map((a) => (
                <tr key={a.id} className="border-b">
                  <td className="p-2">{a.date}</td>
                  <td className="p-2">{a.time_slot}</td>
                  <td className="p-2 font-medium">{a.queue_number}</td>
                  <td className="p-2 capitalize">{a.status.replace("_", " ")}</td>
                  <td className="p-2">
                    <Link
                      to={`/queue/${a.doctor_id}?date=${a.date}`}
                      className="text-sky-600 hover:underline"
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

      <h2 className="mb-2 font-medium text-slate-700">Past</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Date</th>
              <th className="p-2">Time</th>
              <th className="p-2">Queue #</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {past.length === 0 ? (
              <tr><td colSpan={4} className="p-2 text-slate-500">No past appointments.</td></tr>
            ) : (
              past.map((a) => (
                <tr key={a.id} className="border-b">
                  <td className="p-2">{a.date}</td>
                  <td className="p-2">{a.time_slot}</td>
                  <td className="p-2">{a.queue_number}</td>
                  <td className="p-2 capitalize">{a.status.replace("_", " ")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
