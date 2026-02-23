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
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">Manage Queue</h1>
      <div className="mb-4">
        <label className="block text-sm text-slate-600">Doctor</label>
        <select
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
          className="mt-1 rounded border border-slate-300 px-3 py-2"
        >
          <option value="">-- Select doctor --</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name} – {d.specialization}</option>
          ))}
        </select>
      </div>

      {doctorId && (
        <>
          <h2 className="mb-2 font-medium">Today&apos;s appointments</h2>
          {isLoading ? (
            <p className="text-slate-600">Loading…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="p-2">Queue #</th>
                    <th className="p-2">Time</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Priority</th>
                    <th className="p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id} className="border-b">
                      <td className="p-2 font-medium">{a.queue_number}</td>
                      <td className="p-2">{a.time_slot}</td>
                      <td className="p-2 capitalize">{a.status.replace("_", " ")}</td>
                      <td className="p-2">{a.priority}</td>
                      <td className="p-2">
                        {a.status === "waiting" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus.mutate({
                                id: a.id,
                                status: "in_consultation",
                              })
                            }
                            className="mr-2 text-sky-600 hover:underline"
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
                            className="text-green-600 hover:underline"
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
