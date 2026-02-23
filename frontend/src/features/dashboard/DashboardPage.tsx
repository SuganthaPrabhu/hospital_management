import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { getDashboardSummary } from "../../api/dashboard";

export function DashboardPage() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: getDashboardSummary,
  });

  if (isLoading) return <p className="text-slate-600">Loading…</p>;

  const peakData = summary?.peakBookingHours
    ? Object.entries(summary.peakBookingHours).map(([hour, count]) => ({
        hour,
        count,
      }))
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Patients today</p>
          <p className="text-2xl font-bold text-sky-600">
            {summary?.totalPatientsToday ?? 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Completed</p>
          <p className="text-2xl font-bold text-green-600">
            {summary?.totalCompleted ?? 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Avg wait (min)</p>
          <p className="text-2xl font-bold">
            {summary?.avgWaitingMinutes != null
              ? Math.round(summary.avgWaitingMinutes)
              : "–"}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 font-medium">Peak booking hours (today)</h2>
        {peakData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={peakData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-slate-500">No booking data for today yet.</p>
        )}
      </div>
    </div>
  );
}
