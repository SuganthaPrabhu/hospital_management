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
    level === "Low" ? "bg-green-500" : level === "Medium" ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">Hospital Crowd</h1>
      <div className="mb-4">
        <label className="block text-sm text-slate-600">Select hospital</label>
        <select
          value={hospitalId}
          onChange={(e) => setHospitalId(e.target.value)}
          className="mt-1 rounded border border-slate-300 px-3 py-2"
        >
          <option value="">-- Select --</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
      </div>

      {display && (
        <>
          {connected && (
            <span className="mb-2 inline-block rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
              Live
            </span>
          )}
          <div className="mb-4 flex items-center gap-4">
            <div className={`h-12 w-12 rounded-full ${levelColor}`} title={level} />
            <div>
              <p className="font-medium">Level: {level}</p>
              <p className="text-sm text-slate-600">Total inside: {display.totalInside}</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">By department</p>
            <ul className="space-y-1">
              {Object.entries(display.perDepartment || {}).map(([dept, count]) => (
                <li key={dept} className="flex justify-between rounded bg-slate-50 px-3 py-2">
                  <span>{dept}</span>
                  <span className="font-medium">{count}</span>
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
          className="mt-4 rounded border border-slate-300 px-3 py-1.5 text-sm"
        >
          Refresh
        </button>
      )}
    </div>
  );
}
