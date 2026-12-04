import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createVariant,
  getProduct,
  patchProduct,
  patchVariant,
  deleteVariant,
  removeProductImage,
  uploadProductImage,
} from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ProductDetailPage() {
  const { t, direction } = useLanguage();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [sku, setSku] = useState("");
  const [material, setMaterial] = useState("PLA");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [mode, setMode] = useState("IN_STOCK");
  const [days, setDays] = useState("5");

  const product = useQuery({
    queryKey: ["admin-product", id],
    queryFn: () => getProduct(id),
    enabled: !!id,
  });

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["admin-product", id] });
    await qc.invalidateQueries({ queryKey: ["admin-products"] });
  };

  const variantMutation = useMutation({
    mutationFn: () =>
      createVariant(id, {
        sku: sku.trim(),
        material: material.trim(),
        color: color.trim(),
        price: price, // sent as "150.00" by API layer
        fulfillmentMode: mode,
        stockQuantity: mode === "IN_STOCK" ? Number(stock) : 0,
        ...(mode === "MADE_TO_ORDER"
          ? { estimatedProductionDays: Number(days) }
          : {}),
      }),
    onSuccess: async () => {
      toast.success(t("تمت إضافة المتغير"));
      setSku("");
      setColor("");
      setPrice("");
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const imageMutation = useMutation({
    mutationFn: (file: File) => uploadProductImage(id, file),
    onSuccess: async () => {
      toast.success(t("تم رفع الصورة"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const deleteImageMutation = useMutation({
    mutationFn: (imageId: string) => removeProductImage(id, imageId),
    onSuccess: async () => {
      toast.success(t("تم حذف الصورة"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const publishMutation = useMutation({
    mutationFn: (isActive: boolean) => patchProduct(id, { isActive }),
    onSuccess: async () => {
      toast.success(t("تم تحديث حالة المنتج"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const toggleVariant = useMutation({
    mutationFn: ({
      variantId,
      isActive,
    }: {
      variantId: string;
      isActive: boolean;
    }) => patchVariant(variantId, { isActive }),
    onSuccess: refresh,
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const removeVariant = useMutation({
    mutationFn: (variantId: string) => deleteVariant(variantId),
    onSuccess: async () => {
      toast.success(t("تم حذف المتغير"));
      await refresh();
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  if (product.isLoading)
    return (
      <>
        <SiteHeader title="تفاصيل المنتج" />
        <div className="p-8 text-center">{t("جارٍ تحميل المنتج...")}</div>
      </>
    );

  if (product.isError || !product.data)
    return (
      <>
        <SiteHeader title="تفاصيل المنتج" />
        <div className="p-8 text-center text-destructive">
          {t("تعذّر تحميل المنتج.")}
        </div>
      </>
    );

  const p = product.data;

  return (
    <>
      <SiteHeader title="تفاصيل المنتج" />
      <main dir={direction} className="flex-1 space-y-5 p-4 lg:p-6">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowRight className="ml-2 size-4" />
          {t("العودة للمنتجات")}
        </Button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{p.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={p.isActive ? "default" : "secondary"}>
              {p.isActive ? t("منشور") : t("مسودة")}
            </Badge>
            <Button
              disabled={
                publishMutation.isPending ||
                (!p.isActive &&
                  (!p.variants.some((v) => v.isActive) || !p.images.length))
              }
              onClick={() => publishMutation.mutate(!p.isActive)}
            >
              {p.isActive ? t("إلغاء النشر") : t("نشر المنتج")}
            </Button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("صور المنتج")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.images.map((image) => (
                  <div
                    key={image.id}
                    className="group relative overflow-hidden rounded-lg border"
                  >
                    <img
                      src={image.url}
                      alt={image.altText || p.title}
                      className="aspect-square w-full object-cover"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute left-2 top-2 opacity-90"
                      aria-label={t("حذف الصورة")}
                      disabled={deleteImageMutation.isPending}
                      onClick={() => deleteImageMutation.mutate(image.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                {p.images.length === 0 && (
                  <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
                    {t("لم تتم إضافة صور بعد.")}
                  </p>
                )}
              </div>
              <Label
                htmlFor="product-image"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm hover:bg-muted/50"
              >
                <ImagePlus className="size-4" />
                {t("رفع صورة جديدة")}
              </Label>
              <Input
                id="product-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) imageMutation.mutate(file);
                  e.currentTarget.value = "";
                }}
              />
              <p className="text-xs text-muted-foreground">
                {t(
                  "يدعم العقد صور JPEG وPNG وWebP. لا تحذفي آخر صورة لمنتج منشور قبل إلغاء نشره."
                )}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("إضافة متغير للمنتج")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="grid gap-3 sm:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  variantMutation.mutate();
                }}
              >
                <div className="grid gap-2">
                  <Label>{t("SKU")}</Label>
                  <Input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    required
                    dir="ltr"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t("المادة")}</Label>
                  <Input
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t("اللون")}</Label>
                  <Input
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t("السعر بالليرة السورية")}</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t("طريقة التجهيز")}</Label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="IN_STOCK">{t("متوفر بالمخزون")}</option>
                    <option value="MADE_TO_ORDER">
                      {t("تصنيع حسب الطلب")}
                    </option>
                  </select>
                </div>
                {mode === "IN_STOCK" ? (
                  <div className="grid gap-2">
                    <Label>{t("الكمية بالمخزون")}</Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <Label>{t("أيام التصنيع المتوقعة")}</Label>
                    <Input
                      type="number"
                      min="1"
                      step="1"
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                      required
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={variantMutation.isPending}>
                    <Plus className="ml-2 size-4" />
                    {t("إضافة المتغير")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {t("المتغيرات والأسعار والمخزون")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="p-3">{t("SKU")}</th>
                    <th className="p-3">{t("المادة / اللون")}</th>
                    <th className="p-3">{t("السعر")}</th>
                    <th className="p-3">{t("التجهيز")}</th>
                    <th className="p-3">{t("المخزون")}</th>
                    <th className="p-3">{t("الحالة")}</th>
                    <th className="p-3">{t("إجراء")}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.variants.map((v) => (
                    <tr key={v.id} className="border-b last:border-0">
                      <td className="p-3 font-mono" dir="ltr">
                        {v.sku}
                      </td>
                      <td className="p-3">
                        {v.material} / {v.color}
                      </td>
                      <td className="p-3">
                        {formatPrice(v.price ?? v.priceMinor, v.currency)}
                      </td>
                      <td className="p-3">
                        {v.fulfillmentMode === "IN_STOCK"
                          ? t("من المخزون")
                          : t("حسب الطلب")}
                      </td>
                      <td className="p-3">{v.stockQuantity}</td>
                      <td className="p-3">
                        <Badge variant={v.isActive ? "default" : "secondary"}>
                          {v.isActive ? t("فعال") : t("معطّل")}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={toggleVariant.isPending}
                            onClick={() =>
                              toggleVariant.mutate({
                                variantId: v.id,
                                isActive: !v.isActive,
                              })
                            }
                          >
                            {v.isActive ? t("تعطيل") : t("تفعيل")}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={removeVariant.isPending}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `${t("هل تريد حذف المتغير")} ${v.sku}؟ ${t("لا يمكن التراجع.")}`
                                )
                              ) {
                                removeVariant.mutate(v.id);
                              }
                            }}
                          >
                            <Trash2 className="ml-1 size-3" />
                            {t("حذف")}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {p.variants.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-muted-foreground"
                      >
                        {t("لا توجد متغيرات بعد.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
