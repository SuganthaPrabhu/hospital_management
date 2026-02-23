import { apiClient } from "./client";
import type { DashboardSummary } from "../types";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get<DashboardSummary>("/dashboard/summary");
  return data;
}

export async function getDashboardGraphs(): Promise<unknown[]> {
  const { data } = await apiClient.get<unknown[]>("/dashboard/graphs");
  return data;
}
