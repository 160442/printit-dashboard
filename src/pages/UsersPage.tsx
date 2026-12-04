import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listUsers } from "@/api/users";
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
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

const ROLES = [
  { value: "", label: "الكل" },
  { value: "ADMIN", label: "أدمن" },
  { value: "CUSTOMER", label: "زبون" },
];

export function UsersPage() {
  const { t, direction } = useLanguage();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const limit = 20;

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users", { page, limit, role }],
    queryFn: () =>
      listUsers({ page, limit, role: role || undefined }),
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
              onClick={() => {
                setRole(r.value);
                setPage(1);
              }}
            >
              {t(r.label)}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <p className="text-center text-destructive">
            {t("فشل تحميل المستخدمين. تأكد من صلاحية الأدمن.")}
          </p>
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
                      <TableCell dir="ltr" className="font-mono text-xs">
                        {user.email}
                      </TableCell>
                      <TableCell dir="ltr">{user.phone}</TableCell>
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
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                    onClick={() => setPage((p) => p + 1)}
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
