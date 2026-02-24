import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getHospitals } from "../../api/hospitals";
import { getDoctors } from "../../api/doctors";
import { getDoctorSchedules } from "../../api/doctors";
import { createAppointment } from "../../api/appointments";
import type { Hospital, Doctor } from "../../types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BookingWizard() {
  const [step, setStep] = useState(1);
  const [hospitalId, setHospitalId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [priority, setPriority] = useState<"normal" | "emergency">("normal");
  const [created, setCreated] = useState<{ queue_number: number; id: string } | null>(null);
  const [submitError, setSubmitError] = useState("");

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals"],
    queryFn: getHospitals,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["doctors", hospitalId],
    queryFn: () => getDoctors({ hospitalId: hospitalId || undefined }),
    enabled: step >= 2 && !!hospitalId,
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ["schedules", doctorId],
    queryFn: () => getDoctorSchedules(doctorId),
    enabled: step >= 3 && !!doctorId,
  });

  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const weekday = date ? new Date(date).getDay() : -1;
  const daySchedules = schedules.filter((s) => s.weekday === weekday);

  const timeSlots: string[] = [];
  daySchedules.forEach((s) => {
    const [sh, sm] = s.start_time.split(":").map(Number);
    const [eh, em] = s.end_time.split(":").map(Number);
    const startM = sh * 60 + sm;
    const endM = eh * 60 + em;
    const stepM = Math.floor(60 / s.max_patients_per_hour) || 60;
    for (let m = startM; m < endM; m += stepM) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      timeSlots.push(`${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`);
    }
  });

  const handleBook = async () => {
    setSubmitError("");
    try {
      const appointment = await createAppointment({
        doctorId,
        hospitalId,
        date,
        timeSlot,
        priority,
      });
      setCreated({ queue_number: appointment.queue_number, id: appointment.id });
    } catch (err: unknown) {
      const message = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        : "Booking failed";
      setSubmitError(message || "Booking failed");
    }
  };

  if (created) {
    return (
      <div className="app-card">
        <h2 className="mb-1 font-display text-xl text-emerald-300">
          Appointment booked
        </h2>
        <p className="text-sm text-slate-300">
          Your queue number is{" "}
          <span className="font-semibold text-emerald-300">
            {created.queue_number}
          </span>
          .
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Track this visit in{" "}
          <span className="font-medium text-sky-300">My appointments</span> and
          see live queue updates on the queue status screen.
        </p>
      </div>
    );
  }

  return (
    <div className="app-card space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-xl">Book appointment</h1>
          <p className="mt-1 text-xs text-slate-400">
            Choose your hospital, doctor and slot. We&apos;ll assign a smart
            queue number automatically.
          </p>
        </div>
        <div className="flex gap-2 text-[11px] text-slate-400">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs ${
                step === n
                  ? "border-sky-400 bg-sky-500/20 text-sky-200"
                  : "border-slate-700 bg-slate-900/70 text-slate-400"
              }`}
            >
              {n}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs font-medium text-slate-300">
            Step 1 • Select hospital
          </p>
          <select
            value={hospitalId}
            onChange={(e) => setHospitalId(e.target.value)}
            className="input-field max-w-md"
          >
            <option value="">-- Select --</option>
            {(hospitals as Hospital[]).map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} {h.location ? `(${h.location})` : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => hospitalId && setStep(2)}
            className="btn-primary px-6 py-2 text-xs"
          >
            Next: choose doctor
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-xs font-medium text-slate-300">
            Step 2 • Select doctor
          </p>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="input-field max-w-md"
          >
            <option value="">-- Select --</option>
            {(doctors as Doctor[]).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} - {d.specialization}
              </option>
            ))}
          </select>
          {selectedDoctor && (
            <p className="text-xs text-slate-400">
              You selected{" "}
              <span className="text-slate-100">{selectedDoctor.name}</span> •{" "}
              {selectedDoctor.department}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-ghost px-4 py-2 text-xs"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => doctorId && setStep(3)}
              className="btn-primary px-6 py-2 text-xs"
            >
              Next: pick slot
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <p className="text-xs font-medium text-slate-300">
            Step 3 • Date, time & priority
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs text-slate-400">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().slice(0, 10)}
                className="input-field"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-slate-400">Time slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="input-field"
              >
                <option value="">-- Select --</option>
                {timeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {date && daySchedules.length === 0 && (
                <p className="mt-1 text-[11px] text-amber-300">
                  No schedule for {WEEKDAYS[weekday]}.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-slate-400">Priority</label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "normal" | "emergency")
              }
              className="input-field max-w-xs"
            >
              <option value="normal">Normal</option>
              <option value="emergency">Emergency</option>
            </select>
            <p className="text-[11px] text-slate-500">
              Emergency patients are placed ahead of normal queue while still
              respecting FIFO within each priority level.
            </p>
          </div>

          {submitError && (
            <p className="rounded-md border border-red-500/40 bg-red-500/5 px-3 py-2 text-xs text-red-300">
              {submitError}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-ghost px-4 py-2 text-xs"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleBook}
              disabled={!date || !timeSlot}
              className="btn-primary px-6 py-2 text-xs disabled:opacity-60"
            >
              Confirm booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
