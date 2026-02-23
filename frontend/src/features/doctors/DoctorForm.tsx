import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createDoctor, updateDoctor } from "../../api/doctors";
import { getHospitals } from "../../api/hospitals";
import type { Doctor } from "../../types";

interface DoctorFormProps {
  edit?: Doctor | null;
  onSuccess: () => void;
}

export function DoctorForm({ edit, onSuccess }: DoctorFormProps) {
  const [name, setName] = useState(edit?.name ?? "");
  const [specialization, setSpecialization] = useState(edit?.specialization ?? "");
  const [department, setDepartment] = useState(edit?.department ?? "");
  const [avgConsultationMinutes, setAvgConsultationMinutes] = useState(
    edit?.avg_consultation_minutes ?? 15
  );
  const [hospitalId, setHospitalId] = useState(edit?.hospital_id ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals"],
    queryFn: getHospitals,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = {
        name,
        specialization,
        department,
        avgConsultationMinutes,
        hospitalId: hospitalId || undefined,
      };
      if (edit) {
        await updateDoctor(edit.id, body);
      } else {
        await createDoctor(body);
      }
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { error?: { message?: string } } } })
              .response?.data?.error?.message
          : "Failed";
      setError(message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg bg-white p-6 shadow">
      <h2 className="text-lg font-semibold">{edit ? "Edit Doctor" : "Add Doctor"}</h2>
      <div>
        <label className="block text-sm">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label className="block text-sm">Specialization</label>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label className="block text-sm">Department</label>
        <input
          type="text"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label className="block text-sm">Avg consultation (minutes)</label>
        <input
          type="number"
          min={1}
          value={avgConsultationMinutes}
          onChange={(e) => setAvgConsultationMinutes(Number(e.target.value))}
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm">Hospital</label>
        <select
          value={hospitalId}
          onChange={(e) => setHospitalId(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
        >
          <option value="">-- None --</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700 disabled:opacity-50"
      >
        {loading ? "Saving…" : edit ? "Update" : "Create"}
      </button>
    </form>
  );
}
