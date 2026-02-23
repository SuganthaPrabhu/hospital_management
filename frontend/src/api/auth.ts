import { apiClient } from "./client";
import type { User } from "../types";

export interface RegisterBody {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export async function register(body: RegisterBody): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", body);
  return data;
}

export async function login(body: LoginBody): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", body);
  return data;
}

export async function adminLogin(body: LoginBody): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/admin/login", body);
  return data;
}
