import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  listCategories,
  listProducts,
  createProduct,
  patchProduct,
} from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { formatPrice } from "@/lib/format";
import {
  productCreateSchema,
  type ProductCreateValues,
} from "@/lib/schemas";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ProductsPage() {
  const { t, direction } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = 20;
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  const setPage = useCallback(
    (p: number) => {
      const params = new URLSearchParams(searchParams);
      if (p <= 1) params.delete("page");
      else params.set("page", String(p));
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const form = useForm<ProductCreateValues>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: { title: "", description: "", categoryId: "" },
    mode: "onSubmit",
  });

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.products({ page, limit }),
    queryFn: () => listProducts({ page, limit }),
    placeholderData: (prev) => prev,
  });

  const categories = useQuery({
    queryKey: queryKeys.categories,
    queryFn: listCategories,
  });

  const createMutation = useMutation({
    mutationFn: (values: ProductCreateValues) =>
      createProduct({
        title: values.title.trim(),
        description: values.description.trim(),
        ...(values.categoryId ? { categoryId: values.categoryId } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("تم إنشاء المنتج كمسودة"));
      form.reset();
      setShowForm(false);
      await qc.invalidateQueries({ queryKey: queryKeys.productsAll });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      patchProduct(id, { isActive }),
    onSuccess: async () => {
      toast.success(t("تم تحديث حالة المنتج"));
      await qc.invalidateQueries({ queryKey: queryKeys.productsAll });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.pagination.total / limit))
    : 1;

  const onCreate = form.handleSubmit((values) => createMutation.mutate(values));

  return (
    <>
      <SiteHeader title={t("المنتجات")} />
      <main dir={direction} className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{t("كتالوج المنتجات")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(
                "أنشئي المنتجات وأديري المتغيرات والصور وحالة النشر."
              )}
            </p>
          </div>
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="ml-2 size-4" />
            {t("إضافة منتج")}
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("منتج جديد")}</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="grid gap-3 md:grid-cols-2" onSubmit={onCreate}>
                <div className="grid gap-2">
                  <Label htmlFor="product-title">{t("اسم المنتج")}</Label>
                  <Input
                    id="product-title"
                    maxLength={160}
                    aria-invalid={!!form.formState.errors.title}
                    {...form.register("title")}
                  />
                  {form.formState.errors.title && (
                    <p className="text-xs text-destructive" role="alert">
                      {t(form.formState.errors.title.message!)}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="product-category">{t("التصنيف")}</Label>
                  <select
                    id="product-category"
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                    {...form.register("categoryId")}
                  >
                    <option value="">{t("بدون تصنيف")}</option>
                    {categories.data
                      ?.filter((c) => c.isActive)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="product-description">{t("الوصف")}</Label>
                  <textarea
                    id="product-description"
                    rows={3}
                    aria-invalid={!!form.formState.errors.description}
                    className="rounded-md border bg-background px-3 py-2 text-sm aria-invalid:border-destructive"
                    {...form.register("description")}
                  />
                  {form.formState.errors.description && (
                    <p className="text-xs text-destructive" role="alert">
                      {t(form.formState.errors.description.message!)}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 md:col-span-2">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending
                      ? t("جارٍ الإنشاء...")
                      : t("إنشاء كمسودة")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    {t("إلغاء")}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground md:col-span-2">
                  {t(
                    "ينشأ المنتج كمسودة. لإتاحته للزبائن، أضيفي صورة ومتغيراً فعالاً أولاً ثم انشريه من صفحة تفاصيل المنتج."
                  )}
                </p>
              </form>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <div className="space-y-2 rounded-lg border bg-card p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
            <p className="text-sm text-destructive">
              {t("فشل التحميل. حاول مرة أخرى.")}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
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
                    <TableHead>{t("السعر من")}</TableHead>
                    <TableHead>{t("الحالة")}</TableHead>
                    <TableHead>{t("الإجراءات")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-10 text-center text-muted-foreground"
                      >
                        {t("لا توجد منتجات بعد.")}
                      </TableCell>
                    </TableRow>
                  )}
                  {data.data.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <Link
                          to={`/products/${p.id}`}
                          className="font-medium hover:underline"
                        >
                          {p.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {p.startingPrice
                          ? formatPrice(p.startingPrice)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.isActive ? "default" : "secondary"}>
                          {p.isActive ? t("منشور") : t("مسودة")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/products/${p.id}`}
                            className="inline-flex h-7 items-center rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
                          >
                            {t("تفاصيل")}
                          </Link>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({
                                id: p.id,
                                isActive: !p.isActive,
                              })
                            }
                          >
                            {p.isActive ? t("إلغاء النشر") : t("نشر")}
                          </Button>
                        </div>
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
                  onClick={() => setPage(page - 1)}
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
                  onClick={() => setPage(page + 1)}
                >
                  {t("التالي")}
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}
