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
  const { socket, joinDoctorRoom } = useSocket(token);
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 text-white">
      <p className="mb-2 text-lg text-slate-400">Current token</p>
      <p className="text-8xl font-bold text-sky-400">
        {queue?.currentToken ?? "–"}
      </p>
      <p className="mt-8 text-slate-400">Next</p>
      <p className="text-5xl font-semibold">{queue?.nextToken ?? "–"}</p>
    </div>
  );
}
