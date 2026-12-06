import * as React from "react";
import { NavLink, useLocation } from "react-router";
import { useAuthStore } from "@/stores/auth-store";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarGroup, SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/nav-user";
import { LayoutDashboard, Package, Tags, ShoppingBag, Printer, Users } from "lucide-react";
import { PrintItLogo } from "@/components/print-it-logo";
import { useLanguage } from "@/i18n/LanguageProvider";

const links = [
  { to: "/", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/products", label: "المنتجات", icon: Package },
  { to: "/categories", label: "التصنيفات", icon: Tags },
  { to: "/orders", label: "الطلبات", icon: ShoppingBag },
  { to: "/requests", label: "طلبات الطباعة المخصصة", icon: Printer },
  { to: "/users", label: "المستخدمون", icon: Users },
];
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const { t, direction } = useLanguage();
  return (
    <Sidebar collapsible="offcanvas" side={direction === "rtl" ? "right" : "left"} {...props}>
      <SidebarHeader dir={direction} className="border-b px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <PrintItLogo className="h-12 w-[88px] shrink-0" />
          <div className="min-w-0 text-start">
            <p className="text-sm font-bold">{t("لوحة الإدارة")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("إدارة المتجر")}</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("القائمة الرئيسية")}</SidebarGroupLabel>
          <SidebarMenu>
            {links.map(({ to, label, icon: Icon, end }) => (
              <SidebarMenuItem key={to}>
                <SidebarMenuButton tooltip={t(label)} isActive={end ? location.pathname === to : location.pathname.startsWith(to)} render={<NavLink to={to} end={end} />}>
                  <Icon /><span>{t(label)}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <div dir={direction} className="mx-4 mt-auto rounded-xl border bg-muted/40 p-3">
          <p className="text-sm font-semibold">Print It</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{t("إدارة المنتجات والطلبات وتجهيز أعمال الطباعة ثلاثية الأبعاد.")}</p>
        </div>
      </SidebarContent>
      <SidebarFooter dir={direction} className="border-t p-3">
        <NavUser user={{ name: user?.fullName ?? t("مدير المتجر"), email: user?.email ?? "", avatar: "" }} />
      </SidebarFooter>
    </Sidebar>
  );
}
