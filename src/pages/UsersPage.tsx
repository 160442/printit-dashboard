import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { listUsers } from "@/api/users";
import { queryKeys } from "@/api/queryKeys";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const ROLES = [
  { value: "", label: "الكل" },
  { value: "ADMIN", label: "أدمن" },
  { value: "CUSTOMER", label: "زبون" },
];

export function UsersPage() {
  const { t, direction } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const role = searchParams.get("role") || "";
  const limit = 20;

  const setFilters = useCallback(
    (next: { page?: number; role?: string }) => {
      const params = new URLSearchParams(searchParams);
      const p = next.page ?? page;
      const r = next.role !== undefined ? next.role : role;
      if (p <= 1) params.delete("page");
      else params.set("page", String(p));
      if (!r) params.delete("role");
      else params.set("role", r);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams, page, role]
  );

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.users({ page, role: role || "all" }),
    queryFn: () =>
      listUsers({ page, limit, role: role || undefined }),
    placeholderData: (prev) => prev,
  });

  const totalPages = data?.pagination
    ? Math.max(1, Math.ceil(data.pagination.total / limit))
    : 1;

  return (
    <>
      <SiteHeader title="المستخدمون" />
      <main dir={direction} className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <div>
          <h2 className="text-xl font-bold">{t("المستخدمون")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("عرض حسابات العملاء والمديرين المسجلين في المنصة.")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <Button
              key={r.value}
              size="sm"
              variant={role === r.value ? "default" : "outline"}
              onClick={() => setFilters({ role: r.value, page: 1 })}
            >
              {t(r.label)}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="space-y-2 rounded-lg border bg-card p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
            <p className="text-sm text-destructive">{t("فشل التحميل. حاول مرة أخرى.")}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              {t("إعادة المحاولة")}
            </Button>
          </div>
        )}

        {data && (
          <>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("الاسم")}</TableHead>
                    <TableHead>{t("البريد الإلكتروني")}</TableHead>
                    <TableHead>{t("الهاتف")}</TableHead>
                    <TableHead>{t("الدور")}</TableHead>
                    <TableHead>{t("التحقق")}</TableHead>
                    <TableHead>{t("تاريخ التسجيل")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-muted-foreground"
                      >
                        {t("لا يوجد مستخدمون.")}
                      </TableCell>
                    </TableRow>
                  )}
                  {data.data.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.fullName}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        <span dir="ltr">{user.email}</span>
                      </TableCell>
                      <TableCell>
                        <span dir="ltr">{user.phone}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.role === "ADMIN" ? "default" : "secondary"
                          }
                        >
                          {user.role === "ADMIN" ? t("أدمن") : t("زبون")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isVerified ? "default" : "outline"}
                        >
                          {user.isVerified ? t("موثّق") : t("غير موثّق")}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.createdAt ? formatDate(user.createdAt) : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {data.pagination && data.pagination.total > limit && (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {t("الإجمالي")}: {data.pagination.total}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setFilters({ page: page - 1 })}
                  >
                    {t("السابق")}
                  </Button>
                  <span className="flex items-center px-2 text-sm">
                    {page} / {totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setFilters({ page: page + 1 })}
                  >
                    {t("التالي")}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
