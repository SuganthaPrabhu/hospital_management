import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getHospitals } from "../../api/hospitals";
import { getCrowdStatus } from "../../api/queue";
import { useSocket } from "../../hooks/useSocket";
import { useAuth } from "../../hooks/useAuth";
import type { CrowdStatus as CrowdStatusType } from "../../types";

export function CrowdPage() {
  const [hospitalId, setHospitalId] = useState("");
  const { token } = useAuth();
  const { socket, connected, joinHospitalRoom } = useSocket(token);
  const [liveCrowd, setLiveCrowd] = useState<CrowdStatusType | null>(null);

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals"],
    queryFn: getHospitals,
  });

  const { data: crowd, refetch } = useQuery({
    queryKey: ["crowd", hospitalId],
    queryFn: () => getCrowdStatus(hospitalId),
    enabled: !!hospitalId,
  });

  useEffect(() => {
    if (!hospitalId || !socket) return;
    joinHospitalRoom(hospitalId);
    const handler = (payload: unknown) => setLiveCrowd(payload as CrowdStatusType);
    socket.on("crowd_update", handler);
    return () => socket.off("crowd_update", handler);
  }, [hospitalId, socket, joinHospitalRoom]);

  const display = liveCrowd ?? crowd;
  const level = display?.level ?? "Low";
  const levelColor =
    level === "Low"
      ? "bg-emerald-500"
      : level === "Medium"
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <div className="app-card">
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          {connected && <span className="live-dot" />}
          <span>{connected ? "Live crowd feed" : "Snapshot"}</span>
        </div>
      </div>
      <h1 className="mb-4 font-display text-xl">Hospital crowd</h1>
      <div className="mb-4">
        <label className="block text-xs text-slate-400">Select hospital</label>
        <select
          value={hospitalId}
          onChange={(e) => setHospitalId(e.target.value)}
          className="mt-1 input-field max-w-xs"
        >
          <option value="">-- Select --</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
      </div>

      {display && (
        <>
          <div className="mb-4 flex items-center gap-4">
            <div
              className={`row-pulse flex h-12 w-12 items-center justify-center rounded-full ${levelColor}`}
              title={level}
            >
              <span className="text-xs font-semibold text-slate-900">
                {level[0]}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-50">
                Level: {level}
              </p>
              <p className="text-xs text-slate-400">
                Total inside: {display.totalInside}
              </p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-400">
              By department
            </p>
            <ul className="space-y-1 text-xs">
              {Object.entries(display.perDepartment || {}).map(([dept, count]) => (
                <li
                  key={dept}
                  className="flex justify-between rounded-lg bg-slate-900/70 px-3 py-2"
                >
                  <span className="text-slate-200">{dept}</span>
                  <span className="font-medium text-slate-50">{count}</span>
                </li>
              ))}
              {Object.keys(display.perDepartment || {}).length === 0 && (
                <li className="text-slate-500">No data</li>
              )}
            </ul>
          </div>
        </>
      )}

      {hospitalId && !display && <p className="text-slate-500">Loading…</p>}
      {hospitalId && display && (
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 text-xs text-slate-400 underline-offset-2 hover:text-sky-300 hover:underline"
        >
          Refresh
        </button>
      )}
    </div>
  );
}
