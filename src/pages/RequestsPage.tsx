import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { listCustomRequests } from "@/api/requests";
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
import { formatDate, REQUEST_STATUS_AR } from "@/lib/format";
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

const STATUSES = [
  { value: "", label: "الكل" },
  { value: "SUBMITTED", label: "مُقدَّم" },
  { value: "UNDER_REVIEW", label: "قيد المراجعة" },
  { value: "NEEDS_INFO", label: "يحتاج معلومات" },
  { value: "QUOTED", label: "تم التسعير" },
  { value: "REJECTED", label: "مرفوض" },
];

export function RequestsPage() {
  const { t, direction } = useLanguage();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const limit = 20;

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-requests", { page, limit, status }],
    queryFn: () =>
      listCustomRequests({
        page,
        limit,
        status: status || undefined,
      }),
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.pagination.total / limit))
    : 1;

  return (
    <>
      <SiteHeader title="الطلبات المخصصة" />
      <div dir={direction} className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <Button
              key={s.value}
              size="sm"
              variant={status === s.value ? "default" : "outline"}
              onClick={() => {
                setStatus(s.value);
                setPage(1);
              }}
            >
              {t(s.label)}
            </Button>
          ))}
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <p className="text-destructive text-center">
            {t("فشل تحميل الطلبات. تأكد من تشغيل الـ Backend وصلاحيات الأدمن.")}
          </p>
        )}

        {data && (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('العنوان' )}</TableHead>
                    <TableHead>{t('النوع' )}</TableHead>
                    <TableHead>{t('الكمية' )}</TableHead>
                    <TableHead>{t('المادة / اللون' )}</TableHead>
                    <TableHead>{t('الحالة' )}</TableHead>
                    <TableHead>{t('التاريخ' )}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        {t("لا توجد طلبات")}
                      </TableCell>
                    </TableRow>
                  )}
                  {data.data.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.title}</TableCell>
                      <TableCell>{r.type}</TableCell>
                      <TableCell>{r.quantity}</TableCell>
                      <TableCell>
                        {[r.preferredMaterial, r.preferredColor]
                          .filter(Boolean)
                          .join(" / ") || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {t(REQUEST_STATUS_AR[r.status] ?? r.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(r.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" render={<Link to={`/requests/${r.id}`} />}>{t("عرض")}</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {t("الإجمالي")}: {data.pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t("السابق")}
                </Button>
                <span className="flex items-center text-sm">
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
          </>
        )}
      </div>
    </>
  );
}
