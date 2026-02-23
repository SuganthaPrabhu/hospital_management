import { apiClient } from "./client";
import type { Appointment } from "../types";

export interface CreateAppointmentBody {
  doctorId: string;
  hospitalId: string;
  date: string;
  timeSlot: string;
  priority?: "normal" | "emergency";
}

export async function createAppointment(
  body: CreateAppointmentBody
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>("/appointments", body);
  return data;
}

export async function getMyAppointments(): Promise<Appointment[]> {
  const { data } = await apiClient.get<Appointment[]>("/appointments/my");
  return data;
}

export async function getDoctorAppointmentsToday(
  doctorId: string
): Promise<Appointment[]> {
  const { data } = await apiClient.get<Appointment[]>(
    `/appointments/doctor/${doctorId}/today`
  );
  return data;
}

export async function updateAppointmentStatus(
  id: string,
  status: Appointment["status"]
): Promise<Appointment> {
  const { data } = await apiClient.patch<Appointment>(`/appointments/${id}/status`, {
    status,
  });
  return data;
}
