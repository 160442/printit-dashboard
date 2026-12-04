import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { toast } from "sonner";
import { listCategories, listProducts, createProduct, patchProduct } from "@/api/catalog";
import { getApiErrorMessage } from "@/api/client";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/lib/format";
import { Loader2Icon, Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ProductsPage() {
  const { t, direction } = useLanguage();
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const limit = 20;
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-products", { page, limit }], queryFn: () => listProducts({ page, limit }) });
  const categories = useQuery({ queryKey: ["admin-categories"], queryFn: listCategories });
  const createMutation = useMutation({
    mutationFn: () => createProduct({ title: title.trim(), description: description.trim(), ...(categoryId ? { categoryId } : {}) }),
    onSuccess: async () => { toast.success(t("تم إنشاء المنتج كمسودة")); setTitle(""); setDescription(""); setCategoryId(""); setShowForm(false); await qc.invalidateQueries({ queryKey: ["admin-products"] }); },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => patchProduct(id, { isActive }),
    onSuccess: async () => { toast.success(t("تم تحديث حالة المنتج")); await qc.invalidateQueries({ queryKey: ["admin-products"] }); },
    onError: (e) => toast.error(t(getApiErrorMessage(e))),
  });
  const totalPages = data ? Math.max(1, Math.ceil(data.pagination.total / limit)) : 1;
  return <>
    <SiteHeader title="المنتجات" />
    <main dir={direction} className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{t("كتالوج المنتجات")}</h2><p className="mt-1 text-sm text-muted-foreground">{t('أنشئي المنتجات وأديري المتغيرات والصور وحالة النشر.' )}</p></div><Button onClick={() => setShowForm((v) => !v)}><Plus className="ml-2 size-4" />{t("إضافة منتج")}</Button></div>
      {showForm && <Card><CardHeader><CardTitle className="text-base">{t("منتج جديد")}</CardTitle></CardHeader><CardContent><form className="grid gap-3 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }}><div className="grid gap-2"><Label htmlFor="product-title">{t("اسم المنتج")}</Label><Input id="product-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={160} /></div><div className="grid gap-2"><Label htmlFor="product-category">{t("التصنيف")}</Label><select id="product-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm"><option value="">{t("بدون تصنيف")}</option>{categories.data?.filter((c) => c.isActive).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="grid gap-2 md:col-span-2"><Label htmlFor="product-description">{t("الوصف")}</Label><textarea id="product-description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} className="rounded-md border bg-background px-3 py-2 text-sm" /></div><div className="flex gap-2 md:col-span-2"><Button type="submit" disabled={createMutation.isPending || !title.trim() || !description.trim()}>{createMutation.isPending ? t("جارٍ الإنشاء...") : t("إنشاء كمسودة")}</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t("إلغاء")}</Button></div><p className="text-xs text-muted-foreground md:col-span-2">{t('ينشأ المنتج كمسودة. لإتاحته للزبائن، أضيفي صورة ومتغيراً فعالاً أولاً ثم انشريه من صفحة تفاصيل المنتج.' )}</p></form></CardContent></Card>}
      {isLoading && <div className="flex justify-center py-12"><Loader2Icon className="size-8 animate-spin text-muted-foreground" /></div>}
      {error && <p className="text-center text-destructive">{t("فشل تحميل المنتجات. تأكدي من اتصال الـ API وصلاحية الأدمن.")}</p>}
      {data && <><div className="overflow-hidden rounded-lg border"><Table><TableHeader><TableRow><TableHead>{t("المنتج")}</TableHead><TableHead>{t("الحالة")}</TableHead><TableHead>{t("المتغيرات")}</TableHead><TableHead>{t("ابتداءً من")}</TableHead><TableHead>{t("الإجراءات")}</TableHead></TableRow></TableHeader><TableBody>{data.data.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">{t("لا توجد منتجات بعد.")}</TableCell></TableRow>}{data.data.map((p) => <TableRow key={p.id}><TableCell><div className="flex items-center gap-3">{p.images?.[0]?.url ? <img src={p.images[0].url} alt="" className="size-10 rounded-md border object-cover" /> : <div className="size-10 rounded-md bg-muted" />}<div><p className="font-medium">{p.title}</p><p className="text-xs text-muted-foreground" dir="ltr">{p.id.slice(0, 8)}</p></div></div></TableCell><TableCell><Badge variant={p.isActive ? "default" : "secondary"}>{p.isActive ? "منشور" : "مسودة / غير منشور"}</Badge></TableCell><TableCell>{p.variants?.length ?? 0}</TableCell><TableCell>{formatPrice(p.startingPrice ?? p.startingPriceMinor)}</TableCell><TableCell><div className="flex gap-2"><Button size="sm" variant="outline" render={<Link to={`/products/${p.id}`} />}>{t("التفاصيل")}</Button><Button size="sm" variant="ghost" disabled={statusMutation.isPending || (!p.isActive && (!(p.variants?.some(v => v.isActive)) || !(p.images?.length)))} onClick={() => statusMutation.mutate({ id: p.id, isActive: !p.isActive })}>{p.isActive ? "إلغاء النشر" : "نشر"}</Button></div></TableCell></TableRow>)}</TableBody></Table></div><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">الإجمالي: {data.pagination.total}</p><div className="flex items-center gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t("السابق")}</Button><span className="text-sm">{page} / {totalPages}</span><Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>{t("التالي")}</Button></div></div></>}
    </main>
  </>;
}
