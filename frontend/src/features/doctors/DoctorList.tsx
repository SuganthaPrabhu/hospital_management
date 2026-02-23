import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDoctors } from "../../api/doctors";
import { getHospitals } from "../../api/hospitals";
import type { Doctor } from "../../types";

interface DoctorListProps {
  onScheduleClick?: (doctorId: string) => void;
}

export function DoctorList({ onScheduleClick }: DoctorListProps = {}) {
  const handleScheduleClick = onScheduleClick;
  const [hospitalFilter, setHospitalFilter] = useState("");
  const [specialization, setSpecialization] = useState("");

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals"],
    queryFn: getHospitals,
  });

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["doctors", hospitalFilter || undefined, specialization || undefined],
    queryFn: () =>
      getDoctors({
        hospitalId: hospitalFilter || undefined,
        specialization: specialization || undefined,
      }),
  });

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold">Doctors</h1>
      <div className="mb-4 flex flex-wrap gap-4">
        <select
          value={hospitalFilter}
          onChange={(e) => setHospitalFilter(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All hospitals</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Specialization"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2"
        />
      </div>
      {isLoading ? (
        <p className="text-slate-600">Loading…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="p-2">Name</th>
                <th className="p-2">Specialization</th>
                <th className="p-2">Department</th>
                <th className="p-2">Avg consult (min)</th>
                {handleScheduleClick && <th className="p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {(doctors as Doctor[]).map((d) => (
                <tr key={d.id} className="border-b">
                  <td className="p-2 font-medium">{d.name}</td>
                  <td className="p-2">{d.specialization}</td>
                  <td className="p-2">{d.department}</td>
                  <td className="p-2">{d.avg_consultation_minutes}</td>
                  {handleScheduleClick && (
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => handleScheduleClick(d.id)}
                        className="text-sky-600 hover:underline"
                      >
                        Schedules
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
