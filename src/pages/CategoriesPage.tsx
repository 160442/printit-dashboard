import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createCategory,
  listCategories,
  patchCategory,
  deleteCategory,
} from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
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
import { Loader2Icon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function CategoriesPage() {
  const { t, direction } = useLanguage();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: listCategories,
  });

  const create = useMutation({
    mutationFn: () => createCategory({ name: name.trim(), slug: slug.trim() }),
    onSuccess: async () => {
      toast.success(t("تم إنشاء التصنيف"));
      setName("");
      setSlug("");
      await qc.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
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
      await qc.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: async () => {
      toast.success(t("تم حذف التصنيف"));
      await qc.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });

  return (
    <>
      <SiteHeader title="التصنيفات" />
      <main dir={direction} className="flex flex-1 flex-col gap-5 p-4 lg:p-6">
        <div>
          <h2 className="text-xl font-bold">{t("تصنيفات المنتجات")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("أنشئي التصنيفات وعدّليها أو عطّليها عند الحاجة.")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("إضافة تصنيف جديد")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                create.mutate();
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="category-name">{t("اسم التصنيف")}</Label>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category-slug">{t("Slug")}</Label>
                <Input
                  id="category-slug"
                  dir="ltr"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={create.isPending || !name.trim() || !slug.trim()}
              >
                <Plus className="ml-2 size-4" />
                {t("إضافة التصنيف")}
              </Button>
            </form>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
          </div>
        )}
        {error && (
          <p className="text-center text-destructive">
            {t("فشل تحميل التصنيفات.")}
          </p>
        )}

        {data && (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("الاسم")}</TableHead>
                  <TableHead>{t("Slug")}</TableHead>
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
                      {t("لا توجد تصنيفات.")}
                    </TableCell>
                  </TableRow>
                )}
                {data.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      {editing === c.id ? (
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      ) : (
                        c.name
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {editing === c.id ? (
                        <Input
                          dir="ltr"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                        />
                      ) : (
                        c.slug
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
                              disabled={
                                update.isPending ||
                                !editName.trim() ||
                                !editSlug.trim()
                              }
                              onClick={() =>
                                update.mutate({
                                  id: c.id,
                                  body: {
                                    name: editName.trim(),
                                    slug: editSlug.trim(),
                                  },
                                })
                              }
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
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={remove.isPending}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `${t("هل تريد حذف التصنيف")} "${c.name}"؟ ${t("لا يمكن التراجع عن هذا الإجراء.")}`
                                  )
                                ) {
                                  remove.mutate(c.id);
                                }
                              }}
                            >
                              <Trash2 className="ml-1 size-3" />
                              {t("حذف")}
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
