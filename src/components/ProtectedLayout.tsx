import { useEffect, type CSSProperties } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/stores/auth-store";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ProtectedLayout() {
  const { direction } = useLanguage();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const loading = useAuthStore((s) => s.loading);
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    if (!initialized) fetchMe();
  }, [initialized, fetchMe]);

  if (!initialized || loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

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
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
    </div>
  );
}
