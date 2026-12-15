// app/dashboard/CommercialSpecialist/CommercialDashboard.jsx
"use client";

import { estedad } from "@/app/_fonts/fonts";
import { useRouter, useSearchParams } from "next/navigation";
import { useSyncExternalStore, useTransition } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from "recharts";

const CURRENCY = "ریال";
const nf = new Intl.NumberFormat("fa-IR");

const STATUS = {
    ok: { label: "عادی", color: "#10b981" },
    warning: { label: "رو به پایان", color: "#f59e0b" },
    expired: { label: "منقضی‌شده", color: "#ef4444" },
    none: { label: "بدون تاریخ پایان", color: "#94a3b8" },
};

const CARD =
    "rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-900";
const MUTED = "text-night-700/55 dark:text-cream-50/55";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(callback) {
    const mq = window.matchMedia(REDUCED_QUERY);
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
}
function usePrefersReducedMotion() {
    return useSyncExternalStore(
        subscribeReducedMotion,
        () => window.matchMedia(REDUCED_QUERY).matches,
        () => false,
    );
}

function ChartTooltip({ active, payload, label, unit }) {
    if (!active || !payload?.length) return null;
    return (
        <div
            dir="rtl"
            className="rounded-lg border border-amber-800/30 bg-white px-3 py-2 text-xs shadow-lg dark:border-night-700 dark:bg-night-800"
        >
            {label && (
                <p className="mb-1 font-medium text-night-900 dark:text-cream-50">
                    {label}
                </p>
            )}
            {payload.map((p) => (
                <p
                    key={p.dataKey ?? p.name}
                    className="flex items-center gap-2 text-night-700/80 dark:text-cream-50/80"
                >
                    <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: p.payload?.fill ?? p.color }}
                    />
                    <span>{p.name}</span>
                    <span className="ms-auto ps-3 font-semibold text-night-900 dark:text-cream-50">
                        {nf.format(p.value)} {unit}
                    </span>
                </p>
            ))}
        </div>
    );
}

export default function CommercialDashboard({ stats }) {
    const animate = !usePrefersReducedMotion();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const { kpis, contractStatus, attention, attentionTotal, finance } = stats;

    const pieData = contractStatus.map(({ key, value }) => ({
        key,
        name: STATUS[key].label,
        value,
        fill: STATUS[key].color,
    }));
    const pieTotal = pieData.reduce((sum, d) => sum + d.value, 0);

    const yearParam = Number(searchParams.get("year"));
    const selectedYear = finance.year;

    const summaryData = finance.months.map((m) => ({
        name: m.label,
        invoiceAmount: m.invoiceAmount,
        paidAmount: m.paidAmount,
    }));

    function handleFilterChange(key, value) {
        const params = new URLSearchParams(searchParams);
        if (value) params.set(key, value);
        else params.delete(key);
        startTransition(() => router.push(`?${params.toString()}`));
    }

    return (
        <div className="space-y-4">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className={`${CARD} p-4`}>
                    <p className={`text-xs ${MUTED}`}>تعداد کاربران</p>
                    <p className="mt-1 text-2xl font-bold text-night-900 dark:text-cream-50">
                        {nf.format(kpis.totalUsers)}
                    </p>
                </div>
                <div className={`${CARD} p-4`}>
                    <p className={`text-xs ${MUTED}`}>تعداد فاکتورها</p>
                    <p className="mt-1 text-2xl font-bold text-night-900 dark:text-cream-50">
                        {nf.format(kpis.totalInvoices)}
                    </p>
                </div>
                <div className={`${CARD} p-4`}>
                    <p className={`text-xs ${MUTED}`}>قراردادهای رو به پایان</p>
                    <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">
                        {nf.format(
                            attentionTotal -
                                attention.filter((a) => a.status === "expired")
                                    .length,
                        )}
                    </p>
                </div>
                <div className={`${CARD} p-4`}>
                    <p className={`text-xs ${MUTED}`}>قراردادهای منقضی</p>
                    <p className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">
                        {nf.format(
                            attention.filter((a) => a.status === "expired")
                                .length,
                        )}
                    </p>
                </div>
            </div>

            {/* Donut + Attention */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                <section className={`${CARD} p-4 lg:col-span-2`}>
                    <h3
                        className={`${estedad.className} text-lg text-night-900 dark:text-cream-50`}
                    >
                        وضعیت قراردادها
                    </h3>
                    {pieTotal === 0 ? (
                        <p className={`py-8 text-center text-sm ${MUTED}`}>
                            کاربر فعالی برای نمایش وجود ندارد.
                        </p>
                    ) : (
                        <>
                            <div className="relative mx-auto h-52 w-full max-w-64">
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <PieChart>
                                        <Pie
                                            data={pieData.filter(
                                                (d) => d.value > 0,
                                            )}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius="62%"
                                            outerRadius="95%"
                                            paddingAngle={2}
                                            cornerRadius={6}
                                            startAngle={90}
                                            endAngle={-270}
                                            stroke="none"
                                            isAnimationActive={animate}
                                        />
                                        <Tooltip
                                            content={
                                                <ChartTooltip unit="کاربر" />
                                            }
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold text-night-900 dark:text-cream-50">
                                        {nf.format(pieTotal)}
                                    </span>
                                    <span className={`text-xs ${MUTED}`}>
                                        کاربر فعال
                                    </span>
                                </div>
                            </div>
                            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                                {pieData.map((d) => (
                                    <li
                                        key={d.key}
                                        className="flex items-center gap-2 text-night-700/70 dark:text-cream-50/70"
                                    >
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{ background: d.fill }}
                                        />
                                        <span className="truncate">
                                            {d.name}
                                        </span>
                                        <span className="ms-auto font-semibold text-night-900 dark:text-cream-50">
                                            {nf.format(d.value)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>

                {/* Attention list (مانند AdminDashboard) */}
                <section className={`${CARD} p-4 lg:col-span-3`}>
                    <h3
                        className={`${estedad.className} text-lg text-night-900 dark:text-cream-50`}
                    >
                        قراردادهای نیازمند توجه
                    </h3>
                    {/* ... (همان لیست AttentionList که در AdminDashboard بود) ... */}
                </section>
            </div>

            {/* Monthly Collections Chart */}
            <section className={`${CARD} p-4 sm:p-5`}>
                <h3
                    className={`${estedad.className} text-lg text-night-900 dark:text-cream-50`}
                >
                    وصولی‌ها به تفکیک ماه
                </h3>
                <div className="mt-4 h-64 text-night-700/60 dark:text-cream-50/60">
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >
                        <BarChart
                            data={summaryData}
                            margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                        >
                            <CartesianGrid
                                vertical={false}
                                stroke="currentColor"
                                strokeOpacity={0.12}
                            />
                            <XAxis
                                dataKey="name"
                                reversed
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 10 }}
                            />
                            <Tooltip
                                content={<ChartTooltip unit={CURRENCY} />}
                                cursor={{
                                    fill: "currentColor",
                                    fillOpacity: 0.06,
                                }}
                            />
                            <Bar
                                dataKey="invoiceAmount"
                                name="مبلغ فاکتورها"
                                fill="#3b82f6"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={32}
                                isAnimationActive={animate}
                            />
                            <Bar
                                dataKey="paidAmount"
                                name="وصول‌شده"
                                fill="#10b981"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={32}
                                isAnimationActive={animate}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    );
}
