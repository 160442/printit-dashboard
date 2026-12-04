import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { advanceOrder, getOrder } from "@/api/orders";
import { getApiErrorMessage } from "@/api/client";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import type { OrderStatus } from "@/types/api";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  CONFIRMED: "IN_PROGRESS",
  IN_PROGRESS: "READY_FOR_DELIVERY",
  READY_FOR_DELIVERY: "SHIPPED",
  SHIPPED: "DELIVERED",
};

export function OrderDetailPage() {
  const { t, direction } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => getOrder(id!),
    enabled: !!id,
  });

  const mut = useMutation({
    mutationFn: (body: Parameters<typeof advanceOrder>[1]) =>
      advanceOrder(id!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-order", id] });
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      setActionError(null);
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <>
        <SiteHeader title="تفاصيل الطلب" />
        <div className="flex justify-center py-20">
          <Loader2Icon className="size-8 animate-spin" />
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <SiteHeader title="تفاصيل الطلب" />
        <p className="p-6 text-destructive">{t('تعذر تحميل الطلب.')}</p>
      </>
    );
  }

  const next = NEXT_STATUS[data.status];

  return (
    <>
      <SiteHeader title={`طلب ${data.id.slice(0, 8)}…`} />
      <div dir={direction} className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            {t("رجوع")}
          </Button>
          <Badge variant="secondary">
            {t(ORDER_STATUS_AR[data.status] ?? data.status)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {formatDate(data.createdAt)}
          </span>
        </div>

        {actionError && (
          <p className="text-sm text-destructive">{actionError ? t(actionError) : null}</p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('الملخص')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">{t('المصدر: ')}</span>
                {data.source}
              </p>
              <p>
                <span className="text-muted-foreground">{t('المجموع الفرعي: ')}</span>
                {formatPrice(data.subtotal ?? data.subtotalMinor, data.currency)}
              </p>
              <p>
                <span className="text-muted-foreground">{t('الشحن: ')}</span>
                {formatPrice(data.shippingFee ?? data.shippingFeeMinor, data.currency)}
              </p>
              <p className="font-medium">
                {t("الإجمالي:")} {formatPrice(data.total ?? data.totalMinor, data.currency)}
              </p>
              {data.carrier && (
                <p>
                  <span className="text-muted-foreground">{t('الناقل: ')}</span>
                  {data.carrier}
                </p>
              )}
              {data.trackingNumber && (
                <p>
                  <span className="text-muted-foreground">{t('التتبع: ')}</span>
                  {data.trackingNumber}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('عنوان الشحن')}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              {data.shippingAddress ? (
                <>
                  <p>{data.shippingAddress.fullName}</p>
                  <p>{data.shippingAddress.phone}</p>
                  <p>
                    {data.shippingAddress.city}
                    {data.shippingAddress.region
                      ? ` — ${data.shippingAddress.region}`
                      : ""}
                  </p>
                  <p>{data.shippingAddress.street}</p>
                  {data.shippingAddress.deliveryNotes && (
                    <p className="text-muted-foreground">
                      {data.shippingAddress.deliveryNotes}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground">{t("لا يوجد عنوان شحن.")}</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('العناصر')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('العنوان')}</TableHead>
                  <TableHead>{t('الكمية')}</TableHead>
                  <TableHead>{t('سعر الوحدة')}</TableHead>
                  <TableHead>{t('المجموع')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.titleSnapshot}</p>
                        <p className="text-xs text-muted-foreground">
                          {[item.materialSnapshot, item.colorSnapshot]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>
                      {formatPrice(item.unitPrice ?? item.unitPriceMinor, data.currency)}
                    </TableCell>
                    <TableCell>
                      {formatPrice(item.lineTotal ?? item.lineTotalMinor, data.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {next && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('تحديث الحالة')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              {(next === "SHIPPED" || data.status === "READY_FOR_DELIVERY") && (
                <>
                  <div className="grid gap-2">
                    <Label>{t('الناقل')}</Label>
                    <Input
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      placeholder={t("اختياري")}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>{t('رقم التتبع')}</Label>
                    <Input
                      value={tracking}
                      onChange={(e) => setTracking(e.target.value)}
                      placeholder={t("اختياري")}
                    />
                  </div>
                </>
              )}
              <div className="flex items-end">
                <Button
                  disabled={mut.isPending}
                  onClick={() =>
                    mut.mutate({
                      status: next,
                      carrier: carrier || undefined,
                      trackingNumber: tracking || undefined,
                    })
                  }
                >
                  {t("نقل إلى:")} {t(ORDER_STATUS_AR[next] ?? next)}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
