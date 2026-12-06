import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Loader2Icon, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  createCategory,
  listCategories,
  patchCategory,
} from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  categorySchema,
  type CategoryFormValues,
} from "@/lib/schemas";
import { useLanguage } from "@/i18n/LanguageProvider";

type CategoryForm = CategoryFormValues;

export function CategoriesPage() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const form = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", slug: "" },
    mode: "onSubmit",
  });

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: listCategories,
  });

  const create = useMutation({
    mutationFn: (values: CategoryForm) =>
      createCategory({ name: values.name, slug: values.slug }),
    onSuccess: async () => {
      toast.success(t("تم إنشاء التصنيف"));
      form.reset();
      await qc.invalidateQueries({ queryKey: queryKeys.categories });
    },
    onError: (e) => {
      const msg = getApiErrorMessage(e);
      // Surface field-level errors when the API reports a slug conflict
      if (/slug|معرّف|duplicate|exists|موجود/i.test(msg)) {
        form.setError("slug", { message: msg });
      }
      toast.error(t(msg));
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { name?: string; slug?: string; isActive?: boolean };
    }) => patchCategory(id, body),
    onSuccess: async () => {
      toast.success(t("تم تحديث التصنيف"));
      setEditing(null);
      await qc.invalidateQueries({ queryKey: queryKeys.categories });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const onCreate = form.handleSubmit((values) => create.mutate(values));

  return (
    <>
      <SiteHeader title={t("التصنيفات")} />
      <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="size-4" />
              {t("إضافة تصنيف")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onCreate}
              className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">{t("الاسم")}</Label>
                <Input
                  id="cat-name"
                  autoComplete="off"
                  aria-invalid={!!form.formState.errors.name}
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive" role="alert">
                    {t(form.formState.errors.name.message!)}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">{t("المعرّف (slug)")}</Label>
                <Input
                  id="cat-slug"
                  dir="ltr"
                  autoComplete="off"
                  aria-invalid={!!form.formState.errors.slug}
                  {...form.register("slug")}
                />
                {form.formState.errors.slug && (
                  <p className="text-xs text-destructive" role="alert">
                    {t(form.formState.errors.slug.message!)}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="mt-6"
                disabled={create.isPending}
              >
                {create.isPending ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  t("إنشاء")
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="space-y-2 rounded-lg border bg-card p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
            <p className="text-sm text-destructive">
              {t("فشل تحميل التصنيفات")}: {getApiErrorMessage(error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={`ml-1 size-3.5 ${isFetching ? "animate-spin" : ""}`} />
              {t("إعادة المحاولة")}
            </Button>
          </div>
        )}

        {data && (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("الاسم")}</TableHead>
                  <TableHead>{t("المعرّف")}</TableHead>
                  <TableHead>{t("الحالة")}</TableHead>
                  <TableHead>{t("الإجراءات")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-10 text-center text-muted-foreground"
                    >
                      {t("لا توجد تصنيفات بعد.")}
                    </TableCell>
                  </TableRow>
                )}
                {data.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      {editing === c.id ? (
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8"
                        />
                      ) : (
                        <span className="font-medium">{c.name}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {editing === c.id ? (
                        <Input
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          className="h-8"
                          dir="ltr"
                        />
                      ) : (
                        <span className="text-muted-foreground" dir="ltr">
                          {c.slug}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={c.isActive ? "default" : "secondary"}>
                        {c.isActive ? t("نشط") : t("معطّل")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {editing === c.id ? (
                          <>
                            <Button
                              size="sm"
                              disabled={update.isPending}
                              onClick={() => {
                                // Same rules as the create form.
                                const parsed = categorySchema.safeParse({
                                  name: editName,
                                  slug: editSlug,
                                });
                                if (!parsed.success) {
                                  toast.error(t(parsed.error.issues[0].message));
                                  return;
                                }
                                update.mutate({ id: c.id, body: parsed.data });
                              }}
                            >
                              {t("حفظ")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditing(null)}
                            >
                              {t("إلغاء")}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="min-h-9 min-w-9"
                              onClick={() => {
                                setEditing(c.id);
                                setEditName(c.name);
                                setEditSlug(c.slug);
                              }}
                            >
                              <Pencil className="ml-1 size-3" />
                              {t("تعديل")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="min-h-9"
                              disabled={update.isPending}
                              onClick={() =>
                                update.mutate({
                                  id: c.id,
                                  body: { isActive: !c.isActive },
                                })
                              }
                            >
                              {c.isActive ? t("تعطيل") : t("تفعيل")}
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

      </main>
    </>
  );
}
