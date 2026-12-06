import { useMemo, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Package,
  ShoppingBag,
  Printer,
  ArrowLeft,
  Layers3,
  Loader2,
  ChartNoAxesCombined,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router";
import { listProducts } from "@/api/catalog";
import { queryKeys } from "@/api/queryKeys";
import { listOrders } from "@/api/orders";
import { listCustomRequests } from "@/api/requests";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, ORDER_STATUS_AR, REQUEST_STATUS_AR } from "@/lib/format";
import type { Order, CustomRequest } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageProvider";

// Theme-aware chart colours (values live in index.css for both light and dark).
const PRIMARY = "var(--chart-1)";
const SECONDARY = "var(--chart-2)";
const PIE_COLORS = ["var(--pie-1)", "var(--pie-2)", "var(--pie-3)", "var(--pie-4)", "var(--pie-5)", "var(--pie-6)", "var(--pie-7)"];
const TOOLTIP_PROPS: { contentStyle: CSSProperties; itemStyle: CSSProperties; labelStyle: CSSProperties } = {
  contentStyle: { direction: "inherit", borderRadius: 10, background: "var(--popover)", color: "var(--popover-foreground)", border: "1px solid var(--border)" },
  itemStyle: { color: "var(--popover-foreground)" },
  labelStyle: { textAlign: "start", color: "var(--popover-foreground)" },
};
const BAR_CURSOR = { fill: "var(--muted)", opacity: 0.5 };

type Period = "7d" | "30d" | "12m";

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "7d", label: "آخر 7 أيام" },
  { value: "30d", label: "آخر 30 يوم" },
  { value: "12m", label: "آخر 12 شهر" },
];

const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "IN_PROGRESS",
  "READY_FOR_DELIVERY",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

const REQUEST_STATUSES = ["SUBMITTED", "UNDER_REVIEW", "NEEDS_INFO", "QUOTED", "REJECTED"] as const;

function money(value: number, language: "ar" | "en" = "ar") {
  return `${Math.round(value / 100).toLocaleString(language === "ar" ? "ar-SY" : "en-US")} ${language === "ar" ? "ل.س" : "SYP"}`;
}

function getStartDate(period: Period) {
  const date = new Date();
  if (period === "7d") date.setDate(date.getDate() - 6);
  else if (period === "30d") date.setDate(date.getDate() - 29);
  else date.setMonth(date.getMonth() - 11, 1);
  date.setHours(0, 0, 0, 0);
  return date;
}

function buildSalesSeries(orders: Order[], period: Period, language: "ar" | "en" = "ar") {
  const now = new Date();
  const start = getStartDate(period);
  const buckets = new Map<string, { label: string; orders: number; amount: number; sort: number }>();

  if (period === "12m") {
    for (let i = 0; i < 12; i += 1) {
      const date = new Date(start.getFullYear(), start.getMonth() + i, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      buckets.set(key, {
        label: date.toLocaleDateString(language === "ar" ? "ar-SY" : "en-US", { month: "short" }),
        orders: 0,
        amount: 0,
        sort: date.getTime(),
      });
    }
  } else {
    const days = period === "7d" ? 7 : 30;
    for (let i = 0; i < days; i += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      buckets.set(key, {
        label: period === "7d"
          ? date.toLocaleDateString(language === "ar" ? "ar-SY" : "en-US", { weekday: "short" })
          : date.toLocaleDateString(language === "ar" ? "ar-SY" : "en-US", { day: "numeric", month: "short" }),
        orders: 0,
        amount: 0,
        sort: date.getTime(),
      });
    }
  }

  orders.forEach((order) => {
    const created = new Date(order.createdAt);
    if (created < start || created > now || order.status === "CANCELLED") return;
    const key = period === "12m"
      ? `${created.getFullYear()}-${created.getMonth()}`
      : created.toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) return;
    bucket.orders += 1;
    bucket.amount += Number(order.totalMinor ?? order.total ?? 0);
  });

  return [...buckets.values()].sort((a, b) => a.sort - b.sort);
}

function countByStatus<T extends { status: string }>(items: T[], statuses: readonly string[], labels: Record<string, string>) {
  return statuses
    .map((status) => ({ name: labels[status] ?? status, value: items.filter((item) => item.status === status).length }))
    .filter((item) => item.value > 0);
}

export function DashboardPage() {
  const { t, direction, language } = useLanguage();
  const [period, setPeriod] = useState<Period>("30d");
  const products = useQuery({ queryKey: queryKeys.analytics("products"), queryFn: () => listProducts({ page: 1, limit: 100 }) });
  const orders = useQuery({ queryKey: queryKeys.analytics("orders"), queryFn: () => listOrders({ page: 1, limit: 100 }) });
  const requests = useQuery({ queryKey: queryKeys.analytics("requests"), queryFn: () => listCustomRequests({ page: 1, limit: 100 }) });

  // useMemo keeps the array identity stable between renders; a bare
  // `?? []` creates a new array each time and re-runs every memo below.
  const allOrders = useMemo(() => orders.data?.data ?? [], [orders.data]);
  const allRequests = useMemo(() => requests.data?.data ?? [], [requests.data]);
  const startDate = useMemo(() => getStartDate(period), [period]);

  const periodOrders = useMemo(
    () => allOrders.filter((order) => new Date(order.createdAt) >= startDate && order.status !== "CANCELLED"),
    [allOrders, startDate],
  );
  const periodRequests = useMemo(
    () => allRequests.filter((request) => new Date(request.createdAt) >= startDate),
    [allRequests, startDate],
  );

  const salesSeries = useMemo(() => buildSalesSeries(allOrders, period, language), [allOrders, period, language]);
  const orderStatusData = useMemo(
    () => countByStatus(periodOrders, ORDER_STATUSES, Object.fromEntries(Object.entries(ORDER_STATUS_AR).map(([k, v]) => [k, t(v)]))),
    [periodOrders, t],
  );
  const requestStatusData = useMemo(
    () => countByStatus(periodRequests, REQUEST_STATUSES, Object.fromEntries(Object.entries(REQUEST_STATUS_AR).map(([k, v]) => [k, t(v)]))),
    [periodRequests, t],
  );
  const topProducts = useMemo(() => {
    const counts = new Map<string, number>();
    periodOrders.forEach((order) => order.items.forEach((item) => {
      counts.set(item.titleSnapshot, (counts.get(item.titleSnapshot) ?? 0) + item.quantity);
    }));
    return [...counts.entries()]
      .map(([name, quantity]) => ({ name: name.length > 22 ? `${name.slice(0, 22)}…` : name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [periodOrders]);

  const pendingRequests = allRequests.filter((request) => request.status === "SUBMITTED" || request.status === "UNDER_REVIEW").length;
  const ordersUnsupported = orders.data?.unsupported === true;
  // The analytics are computed in the browser from the latest 100 records.
  const truncated =
    (orders.data?.pagination.total ?? 0) > allOrders.length ||
    (requests.data?.pagination.total ?? 0) > allRequests.length;
  const loading = products.isLoading || orders.isLoading || requests.isLoading;
  const hasError = products.isError || requests.isError || (orders.isError && !ordersUnsupported);
  const totalOrderValue = periodOrders.reduce((sum, order) => sum + Number(order.totalMinor ?? order.total ?? 0), 0);

  const cards = [
    { label: t("إجمالي المنتجات"), value: products.data?.pagination.total, icon: Package, hint: "المنتجات المنشورة وغير المنشورة", to: "/products" },
    { label: t("إجمالي الطلبات"), value: ordersUnsupported ? "—" : orders.data?.pagination.total, icon: ShoppingBag, hint: "كل طلبات المتجر", to: "/orders" },
    { label: t("طلبات طباعة قيد المتابعة"), value: pendingRequests, icon: Printer, hint: "طلبات جديدة أو قيد المراجعة", to: "/requests" },
    { label: t("إجمالي طلبات الطباعة"), value: requests.data?.pagination.total, icon: Layers3, hint: "طلبات تصنيع القطع المخصصة", to: "/requests" },
  ];

  return <>
    <SiteHeader title="نظرة عامة" />
    <main className="flex-1 space-y-6 p-4 lg:p-6" dir={direction}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('مرحباً بك في Print It' )}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('إليك ملخص العمليات الإدارية وأداء متجرك.' )}</p>
        </div>
        <Badge variant="outline" className="gap-1.5 px-3 py-1"><span className="size-2 rounded-full bg-emerald-500" />{t('لوحة الإدارة')}</Badge>
      </div>

      {loading && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>}
      {hasError && <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{t('تعذّر تحميل بعض بيانات الملخص. تحققي من اتصال مصدر البيانات.' )}</p>}
      {ordersUnsupported && <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">{t('الـ Backend الحالي لا يوفّر /admin/orders، لذلك إحصاءات الطلبات معطّلة مؤقتاً. المنتجات وطلبات الطباعة تعمل بشكل طبيعي.' )}</p>}

      {truncated && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300" role="status">
          {t("الرسوم والإحصاءات التحليلية مبنية على آخر 100 سجل من كل نوع فقط.")}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, hint, to }) => <Card key={label} className="shadow-none"><CardContent className="flex items-start justify-between p-5"><div className="space-y-2"><p className="text-sm text-muted-foreground">{label}</p><p className="text-3xl font-bold tabular-nums">{value === undefined ? "—" : value.toLocaleString(language === "ar" ? "ar-SY" : "en-US")}</p><p className="text-xs text-muted-foreground">{t(hint)}</p></div><div className="rounded-xl bg-primary/10 p-3 text-primary"><Icon className="size-5" /></div></CardContent><div className="border-t px-5 py-2"><Link to={to} className="inline-flex items-center gap-1 text-xs font-medium text-primary">{t('عرض التفاصيل ' )}<ArrowLeft className="size-3" /></Link></div></Card>)}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2"><ChartNoAxesCombined className="size-5 text-primary" /><h3 className="text-lg font-bold">{t('تحليلات المتجر' )}</h3></div>
          <div className="inline-flex rounded-lg border bg-card p-1" role="group" aria-label={t("الفترة الزمنية")}>
            {PERIOD_OPTIONS.map((option) => <button key={option.value} type="button" onClick={() => setPeriod(option.value)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${period === option.value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"}`}>{t(option.label)}</button>)}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
              <div><CardTitle className="text-base">{t("قيمة الطلبات خلال الفترة")}</CardTitle><p className="mt-1 text-xs text-muted-foreground">{t('قيمة الطلبات غير الملغاة حسب تاريخ إنشائها' )}</p></div>
              <div className="rounded-lg bg-primary/10 p-2 text-primary"><TrendingUp className="size-4" /></div>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-2xl font-bold tabular-nums">{money(totalOrderValue, language)}</p>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesSeries} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                    <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={PRIMARY} stopOpacity={0.28} /><stop offset="95%" stopColor={PRIMARY} stopOpacity={0.02} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} fontSize={11} />
                    <YAxis orientation="right" tickLine={false} axisLine={false} width={52} fontSize={10} tickFormatter={(value: number) => value === 0 ? "0" : `${Math.round(value / 1000)}k`} />
                    <Tooltip formatter={(value) => [money(Number(value ?? 0)), t("قيمة الطلبات")]} {...TOOLTIP_PROPS} />
                    <Area type="monotone" dataKey="amount" stroke={PRIMARY} strokeWidth={2.5} fill="url(#salesFill)" activeDot={{ r: 5, fill: SECONDARY, stroke: PRIMARY, strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader><CardTitle className="text-base">{t("حركة الطلبات")}</CardTitle><p className="text-xs text-muted-foreground">{t('عدد الطلبات المنشأة خلال الفترة المحددة' )}</p></CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesSeries} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} fontSize={11} />
                    <YAxis orientation="right" allowDecimals={false} tickLine={false} axisLine={false} width={28} fontSize={11} />
                    <Tooltip formatter={(value) => [Number(value ?? 0), t("عدد الطلبات")]} {...TOOLTIP_PROPS} cursor={BAR_CURSOR} />
                    <Bar dataKey="orders" fill={SECONDARY} radius={[5, 5, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader><CardTitle className="text-base">{t("توزيع حالات الطلبات")}</CardTitle><p className="text-xs text-muted-foreground">{t('الطلبات غير الملغاة ضمن الفترة المحددة' )}</p></CardHeader>
            <CardContent>
              {orderStatusData.length ? <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="h-[220px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={orderStatusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={86} paddingAngle={3} stroke="none">{orderStatusData.map((entry, index) => <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}</Pie><Tooltip formatter={(value) => [Number(value ?? 0), t("طلب")]} {...TOOLTIP_PROPS} /></PieChart></ResponsiveContainer>
                </div>
                <div className="space-y-3">{orderStatusData.map((item, index) => <div key={item.name} className="flex items-center justify-between gap-2 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} /><span className="truncate text-muted-foreground">{item.name}</span></span><span className="font-semibold tabular-nums">{item.value}</span></div>)}</div>
              </div> : <p className="py-16 text-center text-sm text-muted-foreground">{t('لا توجد طلبات ضمن هذه الفترة.' )}</p>}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader><CardTitle className="text-base">{t("أكثر المنتجات طلباً")}</CardTitle><p className="text-xs text-muted-foreground">{t('حسب الكميات الموجودة في الطلبات ضمن الفترة المحددة' )}</p></CardHeader>
            <CardContent>
              {topProducts.length ? <div className="h-[250px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={topProducts} layout="vertical" margin={{ top: 4, right: 8, left: 8, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><YAxis type="category" dataKey="name" orientation="right" width={125} tickLine={false} axisLine={false} fontSize={11} /><Tooltip formatter={(value) => [Number(value ?? 0), t("الكمية المطلوبة")]} {...TOOLTIP_PROPS} cursor={BAR_CURSOR} /><Bar dataKey="quantity" fill={PRIMARY} radius={[5, 0, 0, 5]} maxBarSize={24} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-muted-foreground">{t('لا توجد بيانات منتجات ضمن هذه الفترة.' )}</p>}
            </CardContent>
          </Card>

          <Card className="shadow-none xl:col-span-2">
            <CardHeader><CardTitle className="text-base">{t("طلبات الطباعة المخصصة")}</CardTitle><p className="text-xs text-muted-foreground">{t('توزيع طلبات الطباعة حسب الحالة خلال الفترة المحددة' )}</p></CardHeader>
            <CardContent>
              {requestStatusData.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{requestStatusData.map((item, index) => <div key={item.name} className="rounded-xl border bg-card p-4"><div className="mb-3 flex items-center justify-between gap-2"><span className="size-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} /><span className="text-xs text-muted-foreground">{item.name}</span></div><p className="text-2xl font-bold tabular-nums">{item.value.toLocaleString(language === "ar" ? "ar-SY" : "en-US")}</p></div>)}</div> : <p className="py-8 text-center text-sm text-muted-foreground">{t('لا توجد طلبات طباعة مخصصة ضمن هذه الفترة.' )}</p>}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="shadow-none"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">{t("أحدث الطلبات")}</CardTitle><Button variant="ghost" size="sm" render={<Link to="/orders" />}>{t('عرض الكل' )}</Button></CardHeader><CardContent>
          {orders.isLoading ? <Loader2 className="mx-auto my-8 size-5 animate-spin" /> : ordersUnsupported ? <p className="py-8 text-center text-sm text-muted-foreground">{t('بيانات الطلبات غير متاحة من الـ Backend الحالي.' )}</p> : allOrders.length ? <div className="space-y-4">{[...allOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((order) => <Link key={order.id} to={`/orders/${order.id}`} className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"><div className="min-w-0"><p className="truncate text-sm font-medium" dir="ltr">#{order.id.slice(0, 8)}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(order.createdAt)}</p></div><div className="flex shrink-0 items-center gap-3"><Badge variant="secondary">{t(ORDER_STATUS_AR[order.status] ?? order.status)}</Badge><span className="text-sm font-semibold">{order.items.length} {t("منتجات")}</span></div></Link>)}</div> : <p className="py-8 text-center text-sm text-muted-foreground">{t('لا توجد طلبات حتى الآن.' )}</p>}
        </CardContent></Card>
        <Card className="shadow-none"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">{t("طلبات الطباعة المخصصة")}</CardTitle><Button variant="ghost" size="sm" render={<Link to="/requests" />}>{t('عرض الكل' )}</Button></CardHeader><CardContent>
          {requests.isLoading ? <Loader2 className="mx-auto my-8 size-5 animate-spin" /> : allRequests.length ? <div className="space-y-4">{[...allRequests].sort((a: CustomRequest, b: CustomRequest) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((request) => <Link key={request.id} to={`/requests/${request.id}`} className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"><div className="min-w-0"><p className="truncate text-sm font-medium">{request.title}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(request.createdAt)}</p></div><Badge variant="secondary">{t(REQUEST_STATUS_AR[request.status] ?? request.status)}</Badge></Link>)}</div> : <p className="py-8 text-center text-sm text-muted-foreground">{t('لا توجد طلبات طباعة مخصصة.' )}</p>}
        </CardContent></Card>
      </section>
    </main>
  </>;
}
