import { create } from "zustand";
import type { User } from "@/types/api";
import * as authApi from "@/api/auth";
import { getApiErrorMessage } from "@/api/client";

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const user = await authApi.login(email, password);
      if (user.role !== "ADMIN") {
        await authApi.logout();
        set({
          user: null,
          loading: false,
          error:
            `تم تسجيل الدخول، لكن هذا الحساب مسجّل كـ ${user.role} وليس ADMIN. ` +
            "لوحة التحكم تحتاج حساب أدمن مفعّل.",
        });
        return false;
      }
      set({ user, loading: false, initialized: true });
      return true;
    } catch (err) {
      set({
        user: null,
        loading: false,
        error: getApiErrorMessage(err),
      });
      return false;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, error: null });
    }
  },

  fetchMe: async () => {
    set({ loading: true });
    try {
      const user = await authApi.getMe();
      if (user.role !== "ADMIN") {
        set({ user: null, loading: false, initialized: true });
        return;
      }
      set({ user, loading: false, initialized: true });
    } catch {
      set({ user: null, loading: false, initialized: true });
    }
  },

  clearError: () => set({ error: null }),
}));
