import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function SiteHeader({ title = "لوحة التحكم" }: { title?: string }) {
  const { language, toggleLanguage, t, direction } = useLanguage();
  return (
    <header dir={direction} className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur">
      <div className="flex w-full items-center gap-3 px-4 lg:px-6">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-5" />
        <h1 className="text-base font-semibold">{title.startsWith("طلب ") ? `${t("طلب")} ${title.slice(4)}` : t(title)}</h1>
        <span className="ms-auto hidden text-xs text-muted-foreground sm:inline">
          {t("إدارة متجر Print It")}
        </span>
        <Button type="button" size="sm" variant="outline" className="h-8 gap-1.5 px-2.5" onClick={toggleLanguage} aria-label="Switch language">
          <Languages className="size-4" />
          <span className="text-xs font-semibold">{language === "ar" ? "EN" : "عربي"}</span>
        </Button>
        <ModeToggle />
      </div>
    </header>
  );
}
