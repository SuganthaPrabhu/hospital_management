import { Link } from "react-router-dom";

export function PatientHome() {
  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-semibold text-slate-800">
        Aggregated System for Hospital Queue Management
      </h1>
      <p className="mb-6 text-slate-600">
        Book appointments, check queue status, and view hospital crowd levels.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/book"
          className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sky-800 hover:bg-sky-100"
        >
          <h2 className="font-medium">Book Appointment</h2>
          <p className="text-sm">Select hospital, doctor, and time slot.</p>
        </Link>
        <Link
          to="/my-appointments"
          className="rounded-lg border border-slate-200 p-4 hover:bg-slate-50"
        >
          <h2 className="font-medium">My Appointments</h2>
          <p className="text-sm">View and track your appointments.</p>
        </Link>
        <Link
          to="/crowd"
          className="rounded-lg border border-slate-200 p-4 hover:bg-slate-50"
        >
          <h2 className="font-medium">Crowd Status</h2>
          <p className="text-sm">See live hospital crowd levels.</p>
        </Link>
      </div>
    </div>
  );
}
