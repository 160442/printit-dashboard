import { useParams, useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useProduct, useProductMutations } from "@/hooks/useProduct";
import { ProductImagesCard } from "@/features/product/ProductImagesCard";
import { ProductVariantsCard } from "@/features/product/ProductVariantsCard";
import { QueryError } from "@/components/query-error";

export function ProductDetailPage() {
  const { t, direction } = useLanguage();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const product = useProduct(id);
  const {
    createVariantMut,
    uploadImageMut,
    deleteImageMut,
    publishMut,
    toggleVariantMut,
    deleteVariantMut,
  } = useProductMutations(id, t);

  if (product.isLoading) {
    return (
      <>
        <SiteHeader title={t("تفاصيل المنتج")} />
        <div className="space-y-4 p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </>
    );
  }

  if (product.isError || !product.data) {
    return (
      <>
        <SiteHeader title={t("تفاصيل المنتج")} />
        <QueryError
          message={t("تعذّر تحميل المنتج.")}
          onRetry={() => product.refetch()}
          retrying={product.isFetching}
        />
      </>
    );
  }

  const p = product.data;

  return (
    <>
      <SiteHeader title={t("تفاصيل المنتج")} />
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
                publishMut.isPending ||
                (!p.isActive &&
                  (!p.variants.some((v) => v.isActive) || !p.images.length))
              }
              onClick={() => publishMut.mutate(!p.isActive)}
            >
              {p.isActive ? t("إلغاء النشر") : t("نشر المنتج")}
            </Button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <ProductImagesCard
            product={p}
            t={t}
            uploading={uploadImageMut.isPending}
            deleting={deleteImageMut.isPending}
            onUpload={(file) => uploadImageMut.mutate(file)}
            onDelete={(imageId) => deleteImageMut.mutate(imageId)}
          />
          <div className="space-y-5">
            <ProductVariantsCard
              product={p}
              t={t}
              creating={createVariantMut.isPending}
              toggling={toggleVariantMut.isPending}
              deleting={deleteVariantMut.isPending}
              onCreate={(values, callbacks) =>
                createVariantMut.mutate(values, callbacks)
              }
              onToggle={(variantId, isActive) =>
                toggleVariantMut.mutate({ variantId, isActive })
              }
              onDelete={(variantId) => deleteVariantMut.mutate(variantId)}
            />
          </div>
        </div>
      </main>
    </>
  );
}
