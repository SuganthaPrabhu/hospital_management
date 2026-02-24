import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDoctors } from "../../api/doctors";
import { getDoctorAppointmentsToday } from "../../api/appointments";
import { updateAppointmentStatus } from "../../api/appointments";
import type { Appointment } from "../../types";

export function AdminQueuePage() {
  const [doctorId, setDoctorId] = useState("");
  const queryClient = useQueryClient();

  const { data: doctors = [] } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["appointments-today", doctorId],
    queryFn: () => getDoctorAppointmentsToday(doctorId),
    enabled: !!doctorId,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Appointment["status"] }) =>
      updateAppointmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments-today", doctorId] });
    },
  });

  return (
    <div className="app-card">
      <h1 className="mb-1 font-display text-xl">Live queue control</h1>
      <p className="mb-4 text-xs text-slate-400">
        Start and complete consultations to drive the live token display and
        queue estimates.
      </p>
      <div className="mb-4">
        <label className="block text-xs text-slate-400">Doctor</label>
        <select
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
          className="mt-1 input-field max-w-xs"
        >
          <option value="">-- Select doctor --</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name} – {d.specialization}</option>
          ))}
        </select>
      </div>

      {doctorId && (
        <>
          <h2 className="mb-2 text-sm font-medium text-slate-200">
            Today&apos;s appointments
          </h2>
          {isLoading ? (
            <p className="text-slate-400">Loading…</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800/60 bg-slate-950/60">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-left text-[11px] uppercase tracking-wide text-slate-500">
                    <th className="p-2">Queue</th>
                    <th className="p-2">Time</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Priority</th>
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr
                      key={a.id}
                      className={`border-b border-slate-800 ${
                        a.status === "in_consultation"
                          ? "bg-sky-950/60 row-pulse"
                          : a.status === "waiting"
                          ? "bg-slate-900/40"
                          : "bg-slate-900/20"
                      }`}
                    >
                      <td className="p-2 font-medium text-slate-50">
                        {a.queue_number}
                      </td>
                      <td className="p-2 text-slate-200">{a.time_slot}</td>
                      <td className="p-2 capitalize text-slate-200">
                        {a.status.replace("_", " ")}
                      </td>
                      <td className="p-2 text-slate-200">{a.priority}</td>
                      <td className="p-2 text-right">
                        {a.status === "waiting" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus.mutate({
                                id: a.id,
                                status: "in_consultation",
                              })
                            }
                            className="mr-2 text-xs text-sky-300 hover:text-sky-200"
                          >
                            Start
                          </button>
                        )}
                        {a.status === "in_consultation" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus.mutate({
                                id: a.id,
                                status: "completed",
                              })
                            }
                            className="text-xs text-emerald-300 hover:text-emerald-200"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
