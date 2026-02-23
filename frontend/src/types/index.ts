export type UserRole = "patient" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Hospital {
  id: string;
  name: string;
  location: string | null;
  created_at?: string;
}

export interface Doctor {
  id: string;
  hospital_id: string | null;
  name: string;
  specialization: string;
  department: string;
  avg_consultation_minutes: number;
  created_at?: string;
}

export interface DoctorSchedule {
  id: string;
  doctor_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  max_patients_per_hour: number;
}

export type AppointmentStatus =
  | "waiting"
  | "in_consultation"
  | "completed"
  | "cancelled";
export type AppointmentPriority = "normal" | "emergency";

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  hospital_id: string;
  date: string;
  time_slot: string;
  queue_number: number;
  status: AppointmentStatus;
  priority: AppointmentPriority;
  created_at?: string;
  updated_at?: string;
  completed_at?: string | null;
  doctor?: Doctor;
  hospital?: Hospital;
}

export interface QueueStatus {
  currentToken: number | null;
  nextToken: number | null;
  totalWaiting: number;
  estimatedMinutes: number;
}

export interface CrowdStatus {
  totalInside: number;
  perDepartment: Record<string, number>;
  level: "Low" | "Medium" | "High";
}

export interface DashboardSummary {
  totalPatientsToday: number;
  totalCompleted: number;
  avgWaitingMinutes: number;
  peakBookingHours: Record<string, number>;
}
