import { apiClient } from "./client";
import type { Hospital } from "../types";

export async function getHospitals(): Promise<Hospital[]> {
  const { data } = await apiClient.get<Hospital[]>("/hospitals");
  return data;
}
