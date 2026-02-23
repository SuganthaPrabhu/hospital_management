import { useState, useEffect } from "react";
import { getDoctorSchedules, setDoctorSchedules } from "../../api/doctors";

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface ScheduleRow {
  weekday: number;
  startTime: string;
  endTime: string;
  maxPatientsPerHour: number;
}

interface ScheduleManagerProps {
  doctorId: string;
  onDone?: () => void;
}

export function ScheduleManager({ doctorId, onDone }: ScheduleManagerProps) {
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDoctorSchedules(doctorId).then((data) => {
      if (!cancelled) {
        setRows(
          data.length
            ? data.map((s) => ({
                weekday: s.weekday,
                startTime: s.start_time.slice(0, 5),
                endTime: s.end_time.slice(0, 5),
                maxPatientsPerHour: s.max_patients_per_hour,
              }))
            : WEEKDAYS.map((weekday) => ({
                weekday,
                startTime: "09:00",
                endTime: "17:00",
                maxPatientsPerHour: 4,
              }))
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [doctorId]);

  const updateRow = (index: number, patch: Partial<ScheduleRow>) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, ...patch } : r))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoctorSchedules(
        doctorId,
        rows.map((r) => ({
          weekday: r.weekday,
          startTime: r.startTime,
          endTime: r.endTime,
          maxPatientsPerHour: r.maxPatientsPerHour,
        }))
      );
      onDone?.();
    } finally {
      setSaving(false);
    }
  };

  if (rows.length === 0) return <p className="text-slate-600">Loading…</p>;

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-4 text-lg font-semibold">Doctor Schedule</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Day</th>
              <th className="p-2">Start</th>
              <th className="p-2">End</th>
              <th className="p-2">Max/hour</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.weekday} className="border-b">
                <td className="p-2">{DAY_NAMES[r.weekday]}</td>
                <td className="p-2">
                  <input
                    type="time"
                    value={r.startTime}
                    onChange={(e) => updateRow(i, { startTime: e.target.value })}
                    className="rounded border px-2 py-1"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="time"
                    value={r.endTime}
                    onChange={(e) => updateRow(i, { endTime: e.target.value })}
                    className="rounded border px-2 py-1"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    min={1}
                    value={r.maxPatientsPerHour}
                    onChange={(e) =>
                      updateRow(i, {
                        maxPatientsPerHour: Number(e.target.value),
                      })
                    }
                    className="w-20 rounded border px-2 py-1"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save schedules"}
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="rounded border border-slate-300 px-4 py-2"
          >
            Back
          </button>
        )}
      </div>
    </div>
  );
}
