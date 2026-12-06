import { useEffect, type CSSProperties } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/stores/auth-store";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ProtectedLayout() {
  const { direction } = useLanguage();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    if (!initialized) fetchMe();
  }, [initialized, fetchMe]);

  // After session check fails → login
  if (initialized && !user) {
    return <Navigate to="/login" replace />;
  }

  // Show the chrome (sidebar + header area) immediately while auth resolves,
  // with a content skeleton instead of a blank full-page spinner.
  return (
    <div dir={direction} className="min-h-svh">
      <TooltipProvider>
        <SidebarProvider
          style={
            {
              "--sidebar-width": "calc(var(--spacing) * 72)",
              "--header-height": "calc(var(--spacing) * 12)",
            } as CSSProperties
          }
        >
          <AppSidebar variant="sidebar" />
          <SidebarInset className="bg-transparent">
            {initialized && user ? (
              <Outlet />
            ) : (
              <div className="flex flex-1 flex-col gap-4 p-6">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-64 w-full rounded-xl" />
                <div className="grid gap-4 md:grid-cols-3">
                  <Skeleton className="h-28 rounded-xl" />
                  <Skeleton className="h-28 rounded-xl" />
                  <Skeleton className="h-28 rounded-xl" />
                </div>
              </div>
            )}
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </div>
  );
}
