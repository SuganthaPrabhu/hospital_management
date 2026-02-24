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
  const date =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const { token } = useAuth();
  const { socket, connected, joinDoctorRoom } = useSocket(token);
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

  const load =
    display && display.totalWaiting
      ? Math.max(8, Math.min(100, (display.totalWaiting / 20) * 100))
      : 0;

  return (
    <div className="app-card">
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          {connected && <span className="live-dot" />}
          <span>{connected ? "Live via Socket.io" : "Offline snapshot"}</span>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px]">
          Today • {date}
        </span>
      </div>

      <h1 className="mb-1 font-display text-xl">
        Queue status {doctor ? `– ${doctor.name}` : ""}
      </h1>
      {doctor && (
        <p className="mb-4 text-xs text-slate-400">
          {doctor.specialization} • {doctor.department}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="app-card-soft">
          <p className="text-xs text-slate-400">Current token</p>
          <p
            key={display?.currentToken ?? "none"}
            className="counter-pop mt-1 text-3xl font-semibold text-sky-400"
          >
            {display?.currentToken ?? "—"}
          </p>
        </div>
        <div className="app-card-soft">
          <p className="text-xs text-slate-400">Next token</p>
          <p
            key={display?.nextToken ?? "none"}
            className="counter-pop mt-1 text-2xl font-semibold text-slate-50"
          >
            {display?.nextToken ?? "—"}
          </p>
        </div>
        <div className="app-card-soft">
          <p className="text-xs text-slate-400">Patients waiting</p>
          <p
            key={display?.totalWaiting ?? 0}
            className="counter-pop mt-1 text-2xl font-semibold text-amber-300"
          >
            {display?.totalWaiting ?? 0}
          </p>
        </div>
        <div className="app-card-soft">
          <p className="text-xs text-slate-400">Est. wait (minutes)</p>
          <p
            key={display?.estimatedMinutes ?? 0}
            className="counter-pop mt-1 text-2xl font-semibold text-emerald-300"
          >
            {display?.estimatedMinutes ?? 0}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>Queue load</span>
          <span>{load ? `${Math.round(load)}%` : "No active queue"}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-violet-500 row-pulse"
            style={{ width: `${load}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => refetch()}
        className="mt-5 text-xs text-slate-400 underline-offset-2 hover:text-sky-300 hover:underline"
      >
        Refresh snapshot manually
      </button>
    </div>
  );
}
