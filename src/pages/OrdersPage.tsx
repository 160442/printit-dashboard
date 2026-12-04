import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { listOrders } from "@/api/orders";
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
import { formatDate, formatPrice, ORDER_STATUS_AR } from "@/lib/format";
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

const STATUSES = [
  { value: "", label: "الكل" },
  { value: "PENDING_PAYMENT", label: "بانتظار الدفع" },
  { value: "CONFIRMED", label: "مؤكد" },
  { value: "IN_PROGRESS", label: "قيد التحضير" },
  { value: "READY_FOR_DELIVERY", label: "جاهز للتسليم" },
  { value: "SHIPPED", label: "تم الشحن" },
  { value: "DELIVERED", label: "تم التسليم" },
  { value: "CANCELLED", label: "ملغى" },
];

export function OrdersPage() {
  const { t, direction } = useLanguage();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const limit = 20;

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-orders", { page, limit, status }],
    queryFn: () =>
      listOrders({ page, limit, status: status || undefined }),
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.pagination.total / limit))
    : 1;

  return (
    <>
      <SiteHeader title="الطلبات" />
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
          <p className="text-destructive text-center">{t("فشل تحميل الطلبات.")}</p>
        )}

        {data?.unsupported && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
            {t(
              "الـ Backend الحالي لا يوفّر نقطة /admin/orders، لذلك لا يمكن عرض كل طلبات المتجر من لوحة التحكم. بقية الأقسام تعمل بشكل طبيعي."
            )}
          </p>
        )}

        {data && (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("المعرف")}</TableHead>
                    <TableHead>{t("المصدر")}</TableHead>
                    <TableHead>{t("الحالة")}</TableHead>
                    <TableHead>{t("الإجمالي")}</TableHead>
                    <TableHead>{t("التاريخ")}</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground"
                      >
                        {t("لا توجد طلبات")}
                      </TableCell>
                    </TableRow>
                  )}
                  {data.data.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">
                        {o.id.slice(0, 8)}…
                      </TableCell>
                      <TableCell>{o.source === "CUSTOM" ? t("مخصص") : t("كتالوج")}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {t(ORDER_STATUS_AR[o.status] ?? o.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {formatPrice(o.total ?? o.totalMinor, o.currency)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(o.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" render={<Link to={`/orders/${o.id}`} />}>{t("عرض")}</Button>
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
