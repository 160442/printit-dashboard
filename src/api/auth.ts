import { api, ensureCsrf, clearCsrf } from "./client";
import type { AuthResponse, User } from "@/types/api";

export async function login(email: string, password: string): Promise<User> {
  await ensureCsrf();
  const { data } = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });
  // Login regenerates session → CSRF from anonymous session is invalid
  clearCsrf();
  await ensureCsrf();
  return data.user;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } finally {
    clearCsrf();
  }
}
