import { apiClient } from "./client";
import type { QueueStatus, CrowdStatus } from "../types";

export async function getQueueStatus(
  doctorId: string,
  date?: string
): Promise<QueueStatus> {
  const { data } = await apiClient.get<QueueStatus>(
    `/queue/doctor/${doctorId}`,
    date ? { params: { date } } : undefined
  );
  return data;
}

export async function getCrowdStatus(hospitalId: string): Promise<CrowdStatus> {
  const { data } = await apiClient.get<CrowdStatus>(
    `/queue/hospital/${hospitalId}`
  );
  return data;
}
