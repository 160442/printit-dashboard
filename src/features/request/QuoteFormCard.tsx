import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { quoteSchema, type QuoteFormValues } from "@/lib/schemas";
import type { CreateQuoteInput } from "@/types/api";

type Props = {
  t: (s: string) => string;
  defaultQuantity?: number;
  pending: boolean;
  onSubmit: (body: CreateQuoteInput) => void;
};

export function QuoteFormCard({
  t,
  defaultQuantity = 1,
  pending,
  onSubmit,
}: Props) {
  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      quantity: defaultQuantity,
      material: "",
      unitPrice: "",
      estimatedProductionDays: 3,
      notes: "",
      estimatedCost: "",
    },
    mode: "onSubmit",
  });

  useEffect(() => {
    if (defaultQuantity > 1) {
      form.setValue("quantity", defaultQuantity);
    }
  }, [defaultQuantity, form]);

  const handle = form.handleSubmit((values) => {
    onSubmit({
      quantity: values.quantity,
      material: values.material.trim(),
      unitPrice: Number(values.unitPrice).toFixed(2),
      estimatedProductionDays: values.estimatedProductionDays,
      notes: values.notes || undefined,
      estimatedCost: values.estimatedCost
        ? Number(values.estimatedCost).toFixed(2)
        : undefined,
    });
  });

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="text-base">{t("إصدار عرض سعر")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={handle}
        >
          <div className="grid gap-2">
            <Label htmlFor="quote-qty">{t("الكمية")}</Label>
            <Input
              id="quote-qty"
              type="number"
              min={1}
              dir="ltr"
              {...form.register("quantity", { valueAsNumber: true })}
            />
            {form.formState.errors.quantity && (
              <p className="text-xs text-destructive" role="alert">
                {t(form.formState.errors.quantity.message!)}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quote-material">{t("المادة")}</Label>
            <Input id="quote-material" {...form.register("material")} />
            {form.formState.errors.material && (
              <p className="text-xs text-destructive" role="alert">
                {t(form.formState.errors.material.message!)}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quote-days">{t("أيام الإنتاج")}</Label>
            <Input
              id="quote-days"
              type="number"
              min={1}
              dir="ltr"
              {...form.register("estimatedProductionDays", { valueAsNumber: true })}
            />
            {form.formState.errors.estimatedProductionDays && (
              <p className="text-xs text-destructive" role="alert">
                {t(form.formState.errors.estimatedProductionDays.message!)}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quote-unit">{t("سعر الوحدة (ل.س)")}</Label>
            <Input
              id="quote-unit"
              type="number"
              min={0}
              step="0.01"
              dir="ltr"
              placeholder="100.00"
              {...form.register("unitPrice")}
            />
            {form.formState.errors.unitPrice && (
              <p className="text-xs text-destructive" role="alert">
                {t(form.formState.errors.unitPrice.message!)}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quote-cost">
              {t("التكلفة التقديرية للإجمالي (اختياري)")}
            </Label>
            <Input
              id="quote-cost"
              type="number"
              min={0}
              step="0.01"
              dir="ltr"
              placeholder="170.00"
              {...form.register("estimatedCost")}
            />
            {form.formState.errors.estimatedCost && (
              <p className="text-xs text-destructive" role="alert">
                {t(form.formState.errors.estimatedCost.message!)}
              </p>
            )}
          </div>
          <div className="grid gap-2 sm:col-span-2 lg:col-span-3">
            <Label htmlFor="quote-notes">{t("ملاحظات")}</Label>
            <Input id="quote-notes" {...form.register("notes")} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit" disabled={pending}>
              {pending ? t("جارٍ الإرسال...") : t("إصدار عرض السعر")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
