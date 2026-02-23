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
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold text-green-700">Appointment Booked</h2>
        <p className="text-slate-600">Your queue number is <strong>{created.queue_number}</strong>.</p>
        <p className="mt-2 text-sm text-slate-500">You can check live queue status from My Appointments.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-6 text-xl font-semibold">Book Appointment</h1>

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="font-medium">Select Hospital</h2>
          <select
            value={hospitalId}
            onChange={(e) => setHospitalId(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            <option value="">-- Select --</option>
            {(hospitals as Hospital[]).map((h) => (
              <option key={h.id} value={h.id}>{h.name} {h.location ? `(${h.location})` : ""}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => hospitalId && setStep(2)}
            className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"
          >
            Next
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="font-medium">Select Doctor</h2>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            <option value="">-- Select --</option>
            {(doctors as Doctor[]).map((d) => (
              <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded border border-slate-300 px-4 py-2"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => doctorId && setStep(3)}
              className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="font-medium">Select Date & Time</h2>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().slice(0, 10)}
            className="rounded border border-slate-300 px-3 py-2"
          />
          <div>
            <label className="block text-sm text-slate-600">Time slot</label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            >
              <option value="">-- Select --</option>
              {timeSlots.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {date && daySchedules.length === 0 && (
              <p className="mt-1 text-sm text-amber-600">No schedule for {WEEKDAYS[weekday]}.</p>
            )}
          </div>
          <div>
            <label className="block text-sm text-slate-600">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "normal" | "emergency")}
              className="mt-1 rounded border border-slate-300 px-3 py-2"
            >
              <option value="normal">Normal</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded border border-slate-300 px-4 py-2"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleBook}
              disabled={!date || !timeSlot}
              className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700 disabled:opacity-50"
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
