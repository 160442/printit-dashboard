import { api } from "./client";
import type { Pagination, User } from "@/types/api";

export interface AdminUserList {
  data: User[];
  pagination: Pagination;
}

/**
 * GET /admin/users returns a plain array on the live backend (not a paginated
 * envelope) and does not accept page/limit/role query parameters. We normalize
 * it here and do filtering/pagination client-side so the UI contract stays the
 * same in mock mode and against the real API.
 */
export async function listUsers(params?: {
  page?: number;
  limit?: number;
  role?: string;
}): Promise<AdminUserList> {
  const { data } = await api.get<User[] | AdminUserList>("/admin/users");

  const users = Array.isArray(data) ? data : data.data;
  const role = params?.role;
  const filtered = role ? users.filter((user) => user.role === role) : users;

  const page = Math.max(1, params?.page ?? 1);
  const limit = Math.max(1, params?.limit ?? 20);
  const start = (page - 1) * limit;

  return {
    data: filtered.slice(start, start + limit),
    pagination: { page, limit, total: filtered.length },
  };
}
