import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createQuote,
  getCustomRequest,
  reviewCustomRequest,
} from "@/api/requests";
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
import { formatDate, REQUEST_STATUS_AR } from "@/lib/format";
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CreateQuoteInput } from "@/types/api";

export function RequestDetailPage() {
  const { t, direction } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-request", id],
    queryFn: () => getCustomRequest(id!),
    enabled: !!id,
  });

  const [reviewNote, setReviewNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [quoteForm, setQuoteForm] = useState({
    quantity: 1,
    material: "",
    unitPrice: "",
    estimatedProductionDays: 3,
    notes: "",
    estimatedCost: "",
  });
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (data?.quantity) {
      setQuoteForm((f) => ({ ...f, quantity: data.quantity }));
    }
  }, [data?.quantity]);

  const reviewMut = useMutation({
    mutationFn: (body: Parameters<typeof reviewCustomRequest>[1]) =>
      reviewCustomRequest(id!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-request", id] });
      qc.invalidateQueries({ queryKey: ["admin-requests"] });
      setActionError(null);
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  const quoteMut = useMutation({
    mutationFn: (body: CreateQuoteInput) => createQuote(id!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-request", id] });
      qc.invalidateQueries({ queryKey: ["admin-requests"] });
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

  return (
    <>
      <SiteHeader title={data.title} />
      <div dir={direction} className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            {t("رجوع")}
          </Button>
          <Badge variant="secondary">
            {t(REQUEST_STATUS_AR[data.status] ?? data.status)}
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
              <CardTitle className="text-base">{t('معلومات الطلب')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">{t('النوع: ')}</span>
                {data.type === "BROKEN_PART"
                  ? t("قطعة مكسورة")
                  : data.type === "FROM_IMAGE"
                    ? t("من صورة")
                    : data.type}
              </p>
              <p>
                <span className="text-muted-foreground">{t('الكمية: ')}</span>
                {data.quantity}
              </p>
              <p>
                <span className="text-muted-foreground">{t('المادة المفضلة: ')}</span>
                {data.preferredMaterial || "—"}
              </p>
              <p>
                <span className="text-muted-foreground">{t('اللون المفضل: ')}</span>
                {data.preferredColor || "—"}
              </p>
              {data.measurements && (
                <p>
                  <span className="text-muted-foreground">{t('القياسات (مم): ')}</span>
                  {[
                    data.measurements.lengthMm != null ? `طول ${data.measurements.lengthMm}` : null,
                    data.measurements.widthMm != null ? `عرض ${data.measurements.widthMm}` : null,
                    data.measurements.heightMm != null ? `ارتفاع ${data.measurements.heightMm}` : null,
                    data.measurements.thicknessMm != null ? `سماكة ${data.measurements.thicknessMm}` : null,
                    data.measurements.holeDiameterMm != null ? `قطر الثقب ${data.measurements.holeDiameterMm}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </p>
              )}
              <p className="whitespace-pre-wrap pt-2">{data.description}</p>
              {data.reviewNote && (
                <p className="text-amber-700 dark:text-amber-400">
                  {t("ملاحظة المراجعة: ")}{data.reviewNote}
                </p>
              )}
              {data.rejectionReason && (
                <p className="text-destructive">
                  {t("سبب الرفض: ")}{data.rejectionReason}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("الصور")} ({data.attachments.length})</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {data.attachments.map((a) => (
                <a
                  key={a.id}
                  href={a.contentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group block w-28 overflow-hidden rounded-lg border"
                  title={a.fileName}
                >
                  <img
                    src={a.contentUrl}
                    alt={a.fileName}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <span className="block truncate px-2 py-1 text-xs">{a.fileName}</span>
                </a>
              ))}
              {data.attachments.length === 0 && (
                <span className="text-muted-foreground text-sm">{t('لا صور')}</span>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Admin actions */}
        {data.status === "SUBMITTED" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('بدء المراجعة')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                disabled={reviewMut.isPending}
                onClick={() =>
                  reviewMut.mutate({ status: "UNDER_REVIEW" })
                }
              >
                {t("بدء المراجعة")}
              </Button>
            </CardContent>
          </Card>
        )}

        {data.status === "UNDER_REVIEW" && (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('طلب معلومات إضافية')}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid gap-2">
                  <Label>{t('الملاحظة للزبون')}</Label>
                  <Input
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder={t("ما الذي ينقص؟")}
                  />
                </div>
                <Button
                  variant="secondary"
                  disabled={!reviewNote.trim() || reviewMut.isPending}
                  onClick={() =>
                    reviewMut.mutate({
                      status: "NEEDS_INFO",
                      reviewNote: reviewNote.trim(),
                    })
                  }
                >
                  {t("إرسال طلب معلومات")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('رفض الطلب')}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid gap-2">
                  <Label>{t('سبب الرفض')}</Label>
                  <Input
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
                <Button
                  variant="destructive"
                  disabled={!rejectionReason.trim() || reviewMut.isPending}
                  onClick={() =>
                    reviewMut.mutate({
                      status: "REJECTED",
                      rejectionReason: rejectionReason.trim(),
                    })
                  }
                >
                  {t("رفض")}
                </Button>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">{t('إصدار عرض سعر')}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="grid gap-2">
                  <Label>{t('الكمية')}</Label>
                  <Input
                    type="number"
                    min={1}
                    value={quoteForm.quantity}
                    onChange={(e) =>
                      setQuoteForm((f) => ({
                        ...f,
                        quantity: Number(e.target.value) || 1,
                      }))
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('المادة')}</Label>
                  <Input
                    value={quoteForm.material}
                    onChange={(e) =>
                      setQuoteForm((f) => ({ ...f, material: e.target.value }))
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('أيام الإنتاج')}</Label>
                  <Input
                    type="number"
                    min={1}
                    value={quoteForm.estimatedProductionDays}
                    onChange={(e) =>
                      setQuoteForm((f) => ({
                        ...f,
                        estimatedProductionDays: Number(e.target.value) || 1,
                      }))
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('سعر الوحدة (ل.س)')}</Label>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={quoteForm.unitPrice}
                    onChange={(e) =>
                      setQuoteForm((f) => ({
                        ...f,
                        unitPrice: e.target.value,
                      }))
                    }
                    placeholder="100.00"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('التكلفة التقديرية للإجمالي (اختياري)')}</Label>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={quoteForm.estimatedCost}
                    onChange={(e) =>
                      setQuoteForm((f) => ({
                        ...f,
                        estimatedCost: e.target.value,
                      }))
                    }
                    placeholder="170.00"
                  />
                </div>
                <div className="grid gap-2 sm:col-span-2 lg:col-span-3">
                  <Label>{t('ملاحظات')}</Label>
                  <Input
                    value={quoteForm.notes ?? ""}
                    onChange={(e) =>
                      setQuoteForm((f) => ({ ...f, notes: e.target.value }))
                    }
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Button
                    disabled={
                      !quoteForm.material.trim() || !quoteForm.unitPrice || quoteMut.isPending
                    }
                    onClick={() =>
                      quoteMut.mutate({
                        quantity: quoteForm.quantity,
                        material: quoteForm.material.trim(),
                        unitPrice: Number(quoteForm.unitPrice).toFixed(2),
                        estimatedProductionDays: quoteForm.estimatedProductionDays,
                        notes: quoteForm.notes || undefined,
                        estimatedCost: quoteForm.estimatedCost
                          ? Number(quoteForm.estimatedCost).toFixed(2)
                          : undefined,
                      })
                    }
                  >
                    {t("إرسال عرض السعر")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
