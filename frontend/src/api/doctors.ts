import { apiClient } from "./client";
import type { Doctor, DoctorSchedule } from "../types";

export interface GetDoctorsParams {
  specialization?: string;
  department?: string;
  hospitalId?: string;
}

export async function getDoctors(params?: GetDoctorsParams): Promise<Doctor[]> {
  const { data } = await apiClient.get<Doctor[]>("/doctors", { params });
  return data;
}

export async function createDoctor(body: {
  name: string;
  specialization: string;
  department: string;
  avgConsultationMinutes?: number;
  hospitalId?: string;
}): Promise<Doctor> {
  const { data } = await apiClient.post<Doctor>("/doctors", body);
  return data;
}

export async function updateDoctor(
  id: string,
  body: Partial<{
    name: string;
    specialization: string;
    department: string;
    avgConsultationMinutes: number;
    hospitalId: string;
  }>
): Promise<Doctor> {
  const { data } = await apiClient.put<Doctor>(`/doctors/${id}`, body);
  return data;
}

export async function getDoctorSchedules(doctorId: string): Promise<DoctorSchedule[]> {
  const { data } = await apiClient.get<DoctorSchedule[]>(`/doctors/${doctorId}/schedules`);
  return data;
}

export async function setDoctorSchedules(
  doctorId: string,
  schedules: Array<{
    weekday: number;
    startTime: string;
    endTime: string;
    maxPatientsPerHour: number;
  }>
): Promise<void> {
  await apiClient.post(`/doctors/${doctorId}/schedules`, schedules);
}
