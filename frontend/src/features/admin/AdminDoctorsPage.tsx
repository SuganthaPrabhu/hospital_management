import { useState } from "react";
import { DoctorList } from "../doctors/DoctorList";
import { DoctorForm } from "../doctors/DoctorForm";
import { ScheduleManager } from "../doctors/ScheduleManager";
import { useQueryClient } from "@tanstack/react-query";
import type { Doctor } from "../../types";

export function AdminDoctorsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [scheduleDoctorId, setScheduleDoctorId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleSuccess = () => {
    setShowForm(false);
    setEditing(null);
    queryClient.invalidateQueries({ queryKey: ["doctors"] });
  };

  if (scheduleDoctorId) {
    return (
      <ScheduleManager
        doctorId={scheduleDoctorId}
        onDone={() => setScheduleDoctorId(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Doctors</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
          }}
          className="rounded bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"
        >
          {showForm ? "Cancel" : "Add Doctor"}
        </button>
      </div>

      {showForm && (
        <DoctorForm
          edit={editing}
          onSuccess={handleSuccess}
        />
      )}

      <DoctorList onScheduleClick={(id) => setScheduleDoctorId(id)} />
    </div>
  );
}
