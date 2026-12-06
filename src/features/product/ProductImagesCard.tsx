import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { swapToPlaceholder } from "@/lib/placeholder";
import type { Product } from "@/types/api";

type Props = {
  product: Product;
  t: (s: string) => string;
  uploading: boolean;
  deleting: boolean;
  onUpload: (file: File) => void;
  onDelete: (imageId: string) => void;
};

export function ProductImagesCard({
  product,
  t,
  uploading,
  deleting,
  onUpload,
  onDelete,
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("صور المنتج")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {product.images.map((image) => (
            <div
              key={image.id}
              className="group relative overflow-hidden rounded-lg border"
            >
              <img
                src={image.url}
                alt={image.altText || product.title}
                width={200}
                height={200}
                loading="lazy"
                className="aspect-square w-full object-cover"
                onError={swapToPlaceholder}
              />
              <Button
                size="icon"
                variant="destructive"
                className="absolute left-2 top-2 opacity-90"
                aria-label={t("حذف الصورة")}
                disabled={deleting}
                onClick={() => onDelete(image.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          {product.images.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
              {t("لم تتم إضافة صور بعد.")}
            </p>
          )}
        </div>
        <Label
          htmlFor="product-image"
          className="flex cursor-pointer has-[+input:focus-visible]:ring-2 has-[+input:focus-visible]:ring-ring/50 items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm hover:bg-muted/50"
        >
          <ImagePlus className="size-4" />
          {uploading ? t("جارٍ الرفع...") : t("رفع صورة جديدة")}
        </Label>
        <Input
          id="product-image"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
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
  );
}
