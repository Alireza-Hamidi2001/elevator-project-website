// app/dashboard/admin/AdminDashboard.jsx
"use client";

import { CONTRACT_WARNING_DAYS } from "@/lib/contract";
import { useSearchParams, useRouter } from "next/navigation";
import { useSyncExternalStore, useTransition } from "react";
import {
    FaCheckCircle,
    FaFileContract,
    FaHourglassHalf,
    FaRegUser,
    FaTicketAlt,
    FaUser,
    FaUsers,
    FaSpinner,
    FaInfoCircle,
    FaUserCircle,
} from "react-icons/fa";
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
import { estedad } from "../_fonts/fonts";
import FinanceFilter from "./FinanceFilter";
import { IoIosWarning } from "react-icons/io";
import Image from "next/image";
import SpinnerMini from "./SpinnerMini";

const CURRENCY = "ریال";

const nf = new Intl.NumberFormat("fa-IR");
const nfYear = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const nfCompact = new Intl.NumberFormat("fa-IR", {
    notation: "compact",
    maximumFractionDigits: 1,
});

const formatMoney = (v) => `${nf.format(v)} ${CURRENCY}`;

const STATUS = {
    ok: {
        label: "عادی",
        color: "#10b981",
        fill: "bg-linear-to-l from-emerald-300 to-emerald-500",
    },
    warning: {
        label: "رو به پایان",
        color: "#f59e0b",
        fill: "bg-amber-500",
    },
    expired: {
        label: "منقضی‌شده",
        color: "#ef4444",
        fill: "bg-linear-to-l from-red-400 to-red-600",
    },
    none: {
        label: "بدون تاریخ پایان",
        color: "#94a3b8",
        fill: "bg-night-700/30 dark:bg-cream-50/30",
    },
};

const SERIES = {
    totalAmount: {
        label: "مبلغ فاکتورها",
        color: "#3b82f6",
        dot: "bg-blue-500",
    },
    paidAmount: {
        label: "پرداخت‌شده",
        color: "#10b981",
        dot: "bg-emerald-500",
    },
};
const REMAINING = { label: "مانده", color: "#f59e0b" };

const EMPTY_SUMMARY = { invoiceCount: 0, totalAmount: 0, paidAmount: 0 };

function summarize(months, selected) {
    if (selected === "annual") {
        return months.reduce(
            (acc, m) => ({
                invoiceCount: acc.invoiceCount + m.invoiceCount,
                totalAmount: acc.totalAmount + m.totalAmount,
                paidAmount: acc.paidAmount + m.paidAmount,
                invoices: [...(acc.invoices || []), ...(m.invoices || [])],
            }),
            { ...EMPTY_SUMMARY, invoices: [] },
        );
    }
    return months.find((m) => String(m.index) === selected) ?? EMPTY_SUMMARY;
}

function settlement({ invoiceCount, totalAmount, paidAmount }) {
    if (invoiceCount === 0) {
        return {
            label: "فاکتوری صادر نشده",
            className: "text-night-700/55 dark:text-cream-50/55",
        };
    }
    const diff = Math.round(totalAmount - paidAmount);
    if (diff === 0) {
        return {
            label: "تسویه",
            className: "text-emerald-700 dark:text-emerald-300",
        };
    }
    if (diff > 0) {
        return {
            label: `مانده: ${formatMoney(diff)}`,
            className: "text-amber-700 dark:text-amber-300",
        };
    }
    return {
        label: `اضافه‌پرداخت: ${formatMoney(-diff)}`,
        className: "text-blue-700 dark:text-blue-300",
    };
}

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

const DASH_CSS = `
@property --dash-n {
    syntax: "<integer>";
    inherits: false;
    initial-value: 0;
}
@keyframes dash-count {
    from { --dash-n: 0; }
    to   { --dash-n: var(--dash-target); }
}
@keyframes dash-grow {
    from { width: 0; }
    to   { width: var(--dash-w); }
}
.dash-count {
    --dash-n: var(--dash-target);
    counter-reset: dash-c var(--dash-n);
    animation: dash-count 1.2s cubic-bezier(.22, 1, .36, 1) .2s both;
}
.dash-count::after {
    content: counter(dash-c, persian);
}
.dash-bar {
    width: var(--dash-w);
    animation: dash-grow 1.1s cubic-bezier(.22, 1, .36, 1) both;
    animation-delay: calc(.6s + var(--i, 0) * 90ms);
}
@media (prefers-reduced-motion: reduce) {
    .dash-count,
    .dash-bar { animation: none; }
}
`;

const CARD =
    "rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-900";
const MUTED = "text-night-700/55 dark:text-cream-50/55";
const AXIS_TICK = { fill: "currentColor", fontSize: 10 };

function ChartCard({ title, subtitle, action, className = "", children }) {
    return (
        <section
            className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 p-4 sm:p-5 ${className} `}
        >
            <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3
                        className={`${estedad.className} text-lg text-night-900 dark:text-cream-50`}
                    >
                        &bull; {title}
                    </h3>
                    {subtitle && (
                        <p
                            className={`flex items-center gap-1 mt-0.5 text-xs text-yellow-700 dark:text-yellow-300`}
                        >
                            <IoIosWarning className="text-lg" />
                            {subtitle}
                        </p>
                    )}
                </div>
                {action}
            </header>
            {children}
        </section>
    );
}

function KpiCard({ icon: Icon, label, value, iconClass }) {
    return (
        <div
            className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 flex items-center gap-3 p-4`}
        >
            <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-night-800 text-night-700/70 dark:text-cream-50/70 ${iconClass}`}
            >
                <Icon
                    className="h-5 w-5"
                    aria-hidden="true"
                />
            </div>
            <div className="min-w-0">
                <p className={`truncate text-xs ${MUTED}`}>{label}</p>
                <p className="mt-1 text-2xl font-bold leading-none text-night-900 dark:text-cream-50">
                    <span className="sr-only">{nf.format(value)}</span>
                    <span
                        aria-hidden="true"
                        className="dash-count"
                        style={{ "--dash-target": value }}
                    />
                </p>
            </div>
        </div>
    );
}

// 👈 SummaryStat با Tooltip شناور
function SummaryStat({ label, value, unit, valueClass = "", tooltip }) {
    return (
        <div className="group relative rounded-lg border border-amber-800/20 bg-white/60 p-3 dark:border-night-700 dark:bg-night-800/60">
            <p className={`text-xs ${MUTED}`}>&mdash; {label}</p>
            <div className="mt-1.5 flex items-center gap-1">
                <p
                    className={`break-words text-sm font-bold leading-6 text-night-900 dark:text-cream-50 ${valueClass}`}
                >
                    {value}
                    {unit && (
                        <span className="ms-1 text-xs font-medium opacity-70">
                            {unit}
                        </span>
                    )}
                </p>

                {tooltip && tooltip.length > 0 && (
                    <FaInfoCircle className="h-3.5 w-3.5 text-night-700/50 dark:text-cream-50/50" />
                )}
            </div>

            {/* Tooltip شناور (با هاور روی کل باکس) */}
            {tooltip && tooltip.length > 0 && (
                <div className="pointer-events-none absolute bottom-full right-0 z-50 mb-2 w-48 rounded-lg border border-amber-800/30 bg-white p-2 text-xs text-night-700 opacity-0 shadow-lg transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 dark:border-night-700 dark:bg-night-800 dark:text-cream-50">
                    <p className="mb-3">کاربران دارای فاکتور:</p>
                    <ul className="grid grid-cols-2 items-center gap-2  max-h-32 overflow-y-auto">
                        {tooltip.map((name, i) => (
                            <li
                                key={i}
                                className="flex items-center gap-1 truncate opacity-70"
                            >
                                <FaUserCircle />
                                {name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function ChartTooltip({ active, payload, label, unit, showNames = true }) {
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
                    {showNames && <span>{p.name}</span>}
                    <span className="ms-auto ps-3 font-semibold text-night-900 dark:text-cream-50">
                        {nf.format(p.value)}
                        {unit ? ` ${unit}` : ""}
                    </span>
                </p>
            ))}
        </div>
    );
}

function EmptyState({ children }) {
    return (
        <div
            className={`flex h-48 items-center justify-center text-center text-sm ${MUTED}`}
        >
            {children}
        </div>
    );
}

function AttentionList({ items, total }) {
    if (total === 0) {
        return (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
                <FaCheckCircle
                    className="h-6 w-6 text-emerald-500"
                    aria-hidden="true"
                />
                <p className={`max-w-xs text-sm leading-6 ${MUTED}`}>
                    قرارداد هیچ کاربری در {nf.format(CONTRACT_WARNING_DAYS)} روز
                    آینده به پایان نمی‌رسد و قرارداد منقضی‌شده‌ای هم وجود ندارد.
                </p>
            </div>
        );
    }

    return (
        <>
            <ul className="space-y-3">
                {items.map((u, i) =>
                    u.status === "expired" ? (
                        <li
                            key={u.id}
                            className="rounded border border-red-500/30 dark:border-red-400/25 bg-red-500/5 dark:bg-red-500/10 p-3"
                        >
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <div className="flex items-center gap-2 truncate font-medium text-night-900 dark:text-cream-50">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-50 text-sm font-bold text-red-600 border border-red-400/25 ring-red-100 dark:bg-red-900/20 dark:text-red-300">
                                        {u.avatar_url ? (
                                            <Image
                                                src={u.avatar_url}
                                                alt={u.name}
                                                width={32}
                                                height={32}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <FaUser />
                                        )}
                                    </div>
                                    {u.name}
                                </div>
                                <span className="shrink-0 text-xs text-red-600 dark:text-red-300">
                                    {nf.format(Math.abs(u.days))} روز پیش منقضی
                                    شده است
                                </span>
                            </div>
                            <p className="mt-1.5 text-xs text-red-600/90 dark:text-red-300/90">
                                نسبت به تمدید اقدام کنید
                            </p>
                        </li>
                    ) : (
                        <li
                            key={u.id}
                            className="rounded-lg border border-amber-800/20 bg-white/60 p-3 dark:border-night-700 dark:bg-night-800/60"
                        >
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <div className="flex items-center gap-2 truncate font-medium text-night-900 dark:text-cream-50">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-transparent text-sm font-bold border border-amber-400/25 ring-amber-100 text-amber-700 dark:text-amber-300 dark:bg-amber-700/10 dark:ring-amber-700/20">
                                        {u.avatar_url ? (
                                            <Image
                                                src={u.avatar_url}
                                                alt={u.name}
                                                width={32}
                                                height={32}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <FaUser />
                                        )}
                                    </div>
                                    {u.name}
                                </div>
                                <span className="shrink-0 text-xs text-amber-700 dark:text-amber-300">
                                    {u.days === 0
                                        ? "امروز پایان می‌یابد"
                                        : `${nf.format(u.days)} روز مانده`}
                                </span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label={`مدت باقی‌مانده قرارداد ${u.name}`}
                                aria-valuemin={0}
                                aria-valuemax={CONTRACT_WARNING_DAYS}
                                aria-valuenow={u.days}
                                className="relative mt-2.5 h-1.5 rounded-full bg-night-700/10 dark:bg-cream-50/10"
                            >
                                <div
                                    className={`dash-bar absolute inset-y-0 start-0 rounded-full ${STATUS.warning.fill}`}
                                    style={{
                                        "--dash-w": `${Math.max(
                                            6,
                                            Math.min(
                                                100,
                                                (u.days /
                                                    CONTRACT_WARNING_DAYS) *
                                                    100,
                                            ),
                                        )}%`,
                                        "--i": i,
                                    }}
                                />
                            </div>
                        </li>
                    ),
                )}
            </ul>

            {total > items.length && (
                <p className={`mt-3 text-center text-xs ${MUTED}`}>
                    و {nf.format(total - items.length)} قرارداد دیگر نیز نیاز به
                    توجه دارد.
                </p>
            )}
        </>
    );
}

function AnnualChart({ months, animate }) {
    return (
        <>
            <div className="h-64 text-night-700/60 dark:text-cream-50/60">
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >
                    <AreaChart
                        data={months}
                        margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                    >
                        <defs>
                            {Object.entries(SERIES).map(([key, s]) => (
                                <linearGradient
                                    key={key}
                                    id={`grad-${key}`}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor={s.color}
                                        stopOpacity={0.35}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={s.color}
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            ))}
                        </defs>

                        <CartesianGrid
                            vertical={false}
                            stroke="currentColor"
                            strokeOpacity={0.15}
                        />
                        <XAxis
                            dataKey="label"
                            reversed
                            interval={0}
                            tickLine={false}
                            axisLine={false}
                            tick={{ ...AXIS_TICK, fontSize: 9 }}
                            tickMargin={4}
                            angle={-45}
                            textAnchor="end"
                            height={50}
                        />
                        <Tooltip
                            content={<ChartTooltip unit={CURRENCY} />}
                            cursor={{
                                stroke: "currentColor",
                                strokeOpacity: 1,
                            }}
                        />

                        <Area
                            type="monotone"
                            dataKey="totalAmount"
                            name={SERIES.totalAmount.label}
                            stroke={SERIES.totalAmount.color}
                            strokeWidth={2.5}
                            fill="url(#grad-totalAmount)"
                            isAnimationActive={animate}
                            animationBegin={300}
                            animationDuration={1400}
                            animationEasing="ease-out"
                        />
                        <Area
                            type="monotone"
                            dataKey="paidAmount"
                            name={SERIES.paidAmount.label}
                            stroke={SERIES.paidAmount.color}
                            strokeWidth={2.5}
                            fill="url(#grad-paidAmount)"
                            isAnimationActive={animate}
                            animationBegin={500}
                            animationDuration={1400}
                            animationEasing="ease-out"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-night-700/70 dark:text-cream-50/70">
                {Object.entries(SERIES).map(([key, s]) => (
                    <span
                        key={key}
                        className="flex items-center gap-2"
                    >
                        <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
                        {s.label}
                    </span>
                ))}
            </div>
        </>
    );
}

function MonthChart({ summary, animate }) {
    const data = [
        {
            name: SERIES.totalAmount.label,
            value: summary.totalAmount,
            fill: SERIES.totalAmount.color,
        },
        {
            name: SERIES.paidAmount.label,
            value: summary.paidAmount,
            fill: SERIES.paidAmount.color,
        },
        {
            name: REMAINING.label,
            value: Math.max(
                0,
                Math.round(summary.totalAmount - summary.paidAmount),
            ),
            fill: REMAINING.color,
        },
    ];

    return (
        <div className="h-64 text-night-700/60 dark:text-cream-50/60">
            <ResponsiveContainer
                width="100%"
                height="100%"
            >
                <BarChart
                    data={data}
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
                        tick={{ ...AXIS_TICK, fontSize: 12 }}
                    />
                    <Tooltip
                        content={
                            <ChartTooltip
                                unit={CURRENCY}
                                showNames={false}
                            />
                        }
                        cursor={{ fill: "currentColor", fillOpacity: 0.06 }}
                    />
                    <Bar
                        dataKey="value"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={72}
                        isAnimationActive={animate}
                        animationBegin={200}
                        animationDuration={1100}
                        animationEasing="ease-out"
                    >
                        {data.map((d) => (
                            <Cell
                                key={d.name}
                                fill={d.fill}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export default function AdminDashboard({ stats }) {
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
    const selectedYear = finance.years.includes(yearParam)
        ? yearParam
        : finance.year;

    const monthParam = searchParams.get("month");
    const selectedMonth =
        monthParam === "annual" ||
        finance.months.some((m) => String(m.index) === monthParam)
            ? monthParam
            : finance.defaultMonth;

    const isAnnual = selectedMonth === "annual";
    const monthInfo = finance.months.find(
        (m) => String(m.index) === selectedMonth,
    );
    const summary = summarize(finance.months, selectedMonth);
    const final = settlement(summary);

    const financeTitle = isAnnual
        ? `گزارش مالی سالانه ${nfYear.format(finance.year)}`
        : `گزارش مالی ${monthInfo?.label ?? ""} ${nfYear.format(finance.year)}`;

    const invoiceCustomers = summary.invoices
        ? [...new Set(summary.invoices.map((inv) => inv.customerName))]
        : [];

    function handleFilterChange(key, value) {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        startTransition(() => {
            router.push(`?${params.toString()}`);
        });
    }

    return (
        <div className="space-y-4">
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard
                    icon={FaUsers}
                    label="کل کاربران"
                    value={kpis.totalUsers}
                />
                <KpiCard
                    icon={FaHourglassHalf}
                    label="قرارداد رو به پایان"
                    value={kpis.expiringSoon}
                />
                <KpiCard
                    icon={FaFileContract}
                    label="قرارداد منقضی‌شده"
                    value={kpis.expired}
                />
                <KpiCard
                    icon={FaTicketAlt}
                    label="تیکت باز"
                    value={kpis.openTickets}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                <ChartCard
                    title="وضعیت قراردادها"
                    subtitle={`«رو به پایان» یعنی ${nf.format(
                        CONTRACT_WARNING_DAYS,
                    )} روز یا کمتر`}
                    className="lg:col-span-2"
                >
                    {pieTotal === 0 ? (
                        <EmptyState>
                            کاربر فعالی برای نمایش وجود ندارد.
                        </EmptyState>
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
                                            animationBegin={250}
                                            animationDuration={1300}
                                            animationEasing="ease-out"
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
                </ChartCard>

                <ChartCard
                    title="قراردادهای نیازمند توجه"
                    subtitle={`کاربرانی که ${nf.format(
                        CONTRACT_WARNING_DAYS,
                    )} روز یا کمتر به پایان قراردادشان مانده یا قرارداد منقضی‌شده دارند`}
                    className="lg:col-span-3"
                >
                    <AttentionList
                        items={attention}
                        total={attentionTotal}
                    />
                </ChartCard>
            </div>

            <ChartCard
                title={financeTitle}
                subtitle="مبالغ به ریال · پرداخت‌ها به ماه صدور فاکتور نسبت داده می‌شوند"
                action={
                    <FinanceFilter
                        year={selectedYear}
                        years={finance.years}
                        month={selectedMonth}
                        months={finance.months}
                        onFilterChange={handleFilterChange}
                        isPending={isPending}
                    />
                }
            >
                <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <SummaryStat
                        label="تعداد فاکتورهای صادرشده"
                        value={nf.format(summary.invoiceCount)}
                        unit="فاکتور"
                        tooltip={invoiceCustomers}
                    />
                    <SummaryStat
                        label="مبلغ کل فاکتورها"
                        value={nf.format(summary.totalAmount)}
                        unit={CURRENCY}
                    />
                    <SummaryStat
                        label="مجموع پرداخت‌شده"
                        value={nf.format(summary.paidAmount)}
                        unit={CURRENCY}
                    />
                    <SummaryStat
                        label="وضعیت نهایی"
                        value={final.label}
                        valueClass={final.className}
                    />
                </div>

                {isPending ? (
                    <div className="flex h-64 items-center justify-center gap-3 text-night-700/60 dark:text-cream-50/60">
                        <SpinnerMini className="h-6 w-6 animate-spin" />
                        <p className="text-sm">در حال بارگذاری</p>
                    </div>
                ) : summary.invoiceCount === 0 ? (
                    <EmptyState>
                        {isAnnual
                            ? "در این سال فاکتوری صادر نشده است."
                            : "در این ماه فاکتوری صادر نشده است."}
                    </EmptyState>
                ) : isAnnual ? (
                    <AnnualChart
                        months={finance.months}
                        animate={animate}
                    />
                ) : (
                    <MonthChart
                        summary={summary}
                        animate={animate}
                    />
                )}
            </ChartCard>
        </div>
    );
}
