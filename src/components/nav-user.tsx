import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, UserRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { useLanguage } from "@/i18n/LanguageProvider";

export function NavUser({ user }: { user: { name: string; email: string; avatar: string } }) {
  const { t, direction } = useLanguage();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const handleLogout = async () => {
    setBusy(true);
    try { await logout(); queryClient.clear(); navigate("/login", { replace: true }); }
    finally { setBusy(false); }
  };
  return (
    <div dir={direction} className="flex items-center gap-3 rounded-lg p-2">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound className="size-4" /></div>
      <div className="min-w-0 flex-1 text-start"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground" dir="ltr">{user.email}</p></div>
      <Button variant="ghost" size="icon" aria-label={t("تسجيل الخروج")} title={t("تسجيل الخروج")} onClick={handleLogout} disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
      </Button>
    </div>
  );
}
