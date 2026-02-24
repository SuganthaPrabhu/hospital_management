import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQueueStatus } from "../../api/queue";
import { useSocket } from "../../hooks/useSocket";
import { useAuth } from "../../hooks/useAuth";
import type { QueueStatus as QueueStatusType } from "../../types";

/**
 * Kiosk-style large display for current and next token.
 * Use route /queue/:doctorId/screen for a full-screen display.
 */
export function TokenDisplayScreen() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const date = new Date().toISOString().slice(0, 10);
  const { token } = useAuth();
  const { socket, connected, joinDoctorRoom } = useSocket(token);
  const [queue, setQueue] = useState<QueueStatusType | null>(null);

  useEffect(() => {
    if (!doctorId) return;
    getQueueStatus(doctorId, date).then(setQueue);
  }, [doctorId, date]);

  useEffect(() => {
    if (!doctorId || !socket) return;
    joinDoctorRoom(doctorId);
    const handler = (payload: unknown) => setQueue(payload as QueueStatusType);
    socket.on("queue_update", handler);
    return () => socket.off("queue_update", handler);
  }, [doctorId, socket, joinDoctorRoom]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 bg-animated text-white">
      <div className="absolute left-6 top-6 flex items-center gap-2 text-xs text-slate-400">
        {connected && <span className="live-dot" />}
        <span>Live token display</span>
      </div>
      <p className="mb-2 text-lg text-slate-400">Current token</p>
      <p
        key={queue?.currentToken ?? "none"}
        className="counter-pop text-8xl font-bold text-sky-400 drop-shadow-[0_0_35px_rgba(56,189,248,0.7)]"
      >
        {queue?.currentToken ?? "—"}
      </p>
      <p className="mt-10 text-slate-400">Next</p>
      <p
        key={queue?.nextToken ?? "none"}
        className="counter-pop text-5xl font-semibold text-slate-50"
      >
        {queue?.nextToken ?? "—"}
      </p>
    </div>
  );
}
