import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getQueueStatus } from "../../api/queue";
import { getDoctors } from "../../api/doctors";
import { useAuth } from "../../hooks/useAuth";
import { useSocket } from "../../hooks/useSocket";
import type { QueueStatus as QueueStatusType } from "../../types";

export function QueueStatusPage() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [searchParams] = useSearchParams();
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const { token } = useAuth();
  const { socket, connected, joinDoctorRoom, onQueueUpdate } = useSocket(token);
  const [liveQueue, setLiveQueue] = useState<QueueStatusType | null>(null);

  const { data: doctors } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(),
  });
  const doctor = doctors?.find((d) => d.id === doctorId);

  const { data: initialQueue, refetch } = useQuery({
    queryKey: ["queue", doctorId, date],
    queryFn: () => getQueueStatus(doctorId!, date),
    enabled: !!doctorId,
  });

  useEffect(() => {
    if (!doctorId || !socket) return;
    joinDoctorRoom(doctorId);
    const handler = (payload: unknown) => {
      setLiveQueue(payload as QueueStatusType);
    };
    socket.on("queue_update", handler);
    return () => {
      socket.off("queue_update", handler);
    };
  }, [doctorId, socket, joinDoctorRoom]);

  const display = liveQueue ?? initialQueue ?? null;

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-2 text-xl font-semibold">
        Queue Status {doctor ? `– ${doctor.name}` : ""}
      </h1>
      {doctor && (
        <p className="mb-4 text-sm text-slate-600">{doctor.specialization} • {doctor.department}</p>
      )}
      {connected && (
        <span className="mb-4 inline-block rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
          Live
        </span>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Current Token</p>
          <p className="text-2xl font-bold text-sky-600">
            {display?.currentToken ?? "–"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Next Token</p>
          <p className="text-2xl font-bold">{display?.nextToken ?? "–"}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Waiting</p>
          <p className="text-2xl font-bold">{display?.totalWaiting ?? 0}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Est. Wait (min)</p>
          <p className="text-2xl font-bold">{display?.estimatedMinutes ?? 0}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => refetch()}
        className="mt-4 rounded border border-slate-300 px-3 py-1.5 text-sm"
      >
        Refresh
      </button>
    </div>
  );
}
