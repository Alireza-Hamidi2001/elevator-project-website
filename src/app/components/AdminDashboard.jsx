"use client";

import { useSyncExternalStore } from "react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    FaUsers,
    FaHourglassHalf,
    FaFileContract,
    FaTicketAlt,
} from "react-icons/fa";

// ────────────────────────────────────────────────────────
// ثابت‌ها و توابع کمکی
// ────────────────────────────────────────────────────────
const CURRENCY = "تومان"; // اگر واحد پول پروژه ریال است، اینجا عوض کنید
const WINDOW_DAYS = 90; // نوار هر کاربر: ۹۰ روز مانده = نوار کامل

const nf = new Intl.NumberFormat("fa-IR");
const nfCompact = new Intl.NumberFormat("fa-IR", {
    notation: "compact",
    maximumFractionDigits: 1,
});

// رنگ‌ها (hex برای SVG) + کلاس‌های کامل Tailwind (برای نوارها)
const STATUS = {
    ok: {
        label: "معتبر",
        color: "#10b981",
        text: "text-emerald-700 dark:text-emerald-300",
        fill: "bg-linear-to-l from-emerald-300 to-emerald-500",
    },
    warning: {
        label: "رو به پایان",
        color: "#f59e0b",
        text: "text-amber-700 dark:text-amber-300",
        fill: "bg-linear-to-l from-amber-300 to-amber-500",
    },
    expired: {
        label: "منقضی‌شده",
        color: "#ef4444",
        text: "text-red-600 dark:text-red-300",
        fill: "bg-linear-to-l from-red-400 to-red-600",
    },
    none: {
        label: "بدون تاریخ پایان",
        color: "#94a3b8",
        text: "text-night-700/60 dark:text-cream-50/60",
        fill: "bg-night-700/30 dark:bg-cream-50/30",
    },
};

const SERIES = {
    invoiced: { label: "فاکتور صادرشده", color: "#3b82f6", dot: "bg-blue-500" },
    paid: { label: "دریافتی", color: "#10b981", dot: "bg-emerald-500" },
};

function daysLabel({ days, status }) {
    if (status === "expired")
        return `${nf.format(Math.abs(days))} روز از انقضا گذشته`;
    if (days === 0) return "امروز پایان می‌یابد";
    return `${nf.format(days)} روز مانده`;
}

// احترام به prefers-reduced-motion برای انیمیشن‌های Recharts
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

// یک «لحظه‌ی ورود» هماهنگ: شمارش اعداد + پر شدن نوارها (نمودارها انیمیشن خودشان را دارند)
// همان تکنیک شمارش ProfileCard (عدد فارسی با counter-style)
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

// ────────────────────────────────────────────────────────
// اجزای کوچک
// ────────────────────────────────────────────────────────
const CARD =
    "rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-900";
const MUTED = "text-night-700/55 dark:text-cream-50/55";

function ChartCard({ title, subtitle, className = "", children }) {
    return (
        <section className={`${CARD} p-4 sm:p-5 ${className}`}>
            <header className="mb-4">
                <h3 className="text-sm font-semibold text-night-900 dark:text-cream-50">
                    {title}
                </h3>
                {subtitle && (
                    <p className={`mt-0.5 text-xs ${MUTED}`}>{subtitle}</p>
                )}
            </header>
            {children}
        </section>
    );
}

function KpiCard({ icon: Icon, label, value, iconClass }) {
    return (
        <div className={`${CARD} flex items-center gap-3 p-4`}>
            <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-night-800 ${iconClass}`}
            >
                <Icon
                    className="h-4 w-4"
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

// ────────────────────────────────────────────────────────
// کامپوننت اصلی
// ────────────────────────────────────────────────────────
export default function AdminDashboard({ stats }) {
    const animate = !usePrefersReducedMotion();
    const { kpis, contractStatus, attention, monthly } = stats;

    const pieData = contractStatus.map(({ key, value }) => ({
        key,
        name: STATUS[key].label,
        value,
        fill: STATUS[key].color,
    }));
    const pieTotal = pieData.reduce((sum, d) => sum + d.value, 0);

    const totalInvoiced = monthly.reduce((s, m) => s + m.invoiced, 0);
    const totalPaid = monthly.reduce((s, m) => s + m.paid, 0);
    const hasMonthly = totalInvoiced > 0 || totalPaid > 0;

    const axisTick = { fill: "currentColor", fontSize: 12 };

    return (
        <div className="space-y-4">
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            {/* شاخص‌های کلیدی */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard
                    icon={FaUsers}
                    label="کل کاربران"
                    value={kpis.totalUsers}
                    iconClass="text-blue-600 dark:text-blue-300"
                />
                <KpiCard
                    icon={FaHourglassHalf}
                    label="قرارداد رو به پایان"
                    value={kpis.expiringSoon}
                    iconClass="text-amber-600 dark:text-amber-300"
                />
                <KpiCard
                    icon={FaFileContract}
                    label="قرارداد منقضی‌شده"
                    value={kpis.expired}
                    iconClass="text-red-600 dark:text-red-300"
                />
                <KpiCard
                    icon={FaTicketAlt}
                    label="تیکت باز"
                    value={kpis.openTickets}
                    iconClass="text-violet-600 dark:text-violet-300"
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                {/* دونات: وضعیت قراردادها */}
                <ChartCard
                    title="وضعیت قراردادها"
                    subtitle="کاربران فعال · «رو به پایان» یعنی ۳۰ روز یا کمتر"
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

                {/* ناحیه‌ای: فاکتور و دریافتی ۶ ماه اخیر */}
                <ChartCard
                    title="فاکتور و دریافتی ۶ ماه اخیر"
                    subtitle="به تفکیک ماه شمسی"
                    className="lg:col-span-3"
                >
                    {!hasMonthly ? (
                        <EmptyState>
                            در ۶ ماه اخیر فاکتور یا پرداختی ثبت نشده است.
                        </EmptyState>
                    ) : (
                        <>
                            <div className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-night-700/70 dark:text-cream-50/70">
                                {[
                                    ["invoiced", totalInvoiced],
                                    ["paid", totalPaid],
                                ].map(([key, total]) => (
                                    <span
                                        key={key}
                                        className="flex items-center gap-2"
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full ${SERIES[key].dot}`}
                                        />
                                        {SERIES[key].label}
                                        <b className="font-semibold text-night-900 dark:text-cream-50">
                                            {nf.format(total)} {CURRENCY}
                                        </b>
                                    </span>
                                ))}
                            </div>

                            <div className="h-60 text-night-700/60 dark:text-cream-50/60">
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <AreaChart
                                        data={monthly}
                                        margin={{
                                            top: 8,
                                            right: 4,
                                            left: 4,
                                            bottom: 0,
                                        }}
                                    >
                                        <defs>
                                            {Object.entries(SERIES).map(
                                                ([key, s]) => (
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
                                                ),
                                            )}
                                        </defs>

                                        <CartesianGrid
                                            vertical={false}
                                            stroke="currentColor"
                                            strokeOpacity={0.12}
                                        />
                                        {/* RTL: قدیمی‌ترین ماه سمت راست */}
                                        <XAxis
                                            dataKey="month"
                                            reversed
                                            tickLine={false}
                                            axisLine={false}
                                            tick={axisTick}
                                        />
                                        <YAxis
                                            orientation="right"
                                            width={64}
                                            tickLine={false}
                                            axisLine={false}
                                            tick={axisTick}
                                            tickFormatter={(v) =>
                                                nfCompact.format(v)
                                            }
                                        />
                                        <Tooltip
                                            content={
                                                <ChartTooltip unit={CURRENCY} />
                                            }
                                            cursor={{
                                                stroke: "currentColor",
                                                strokeOpacity: 0.25,
                                            }}
                                        />

                                        <Area
                                            type="monotone"
                                            dataKey="invoiced"
                                            name={SERIES.invoiced.label}
                                            stroke={SERIES.invoiced.color}
                                            strokeWidth={2.5}
                                            fill="url(#grad-invoiced)"
                                            isAnimationActive={animate}
                                            animationBegin={400}
                                            animationDuration={1400}
                                            animationEasing="ease-out"
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="paid"
                                            name={SERIES.paid.label}
                                            stroke={SERIES.paid.color}
                                            strokeWidth={2.5}
                                            fill="url(#grad-paid)"
                                            isAnimationActive={animate}
                                            animationBegin={600}
                                            animationDuration={1400}
                                            animationEasing="ease-out"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </>
                    )}
                </ChartCard>
            </div>

            {/* نزدیک‌ترین پایان قرارداد */}
            <ChartCard
                title="قراردادهای نیازمند توجه"
                subtitle="کاربرانی که قراردادشان زودتر تمام می‌شود یا شده است · هرچه نوار کوتاه‌تر، فوری‌تر"
            >
                {attention.length === 0 ? (
                    <EmptyState>
                        قرارداد ثبت‌شده‌ای برای نمایش وجود ندارد.
                    </EmptyState>
                ) : (
                    <ul className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
                        {attention.map((u, i) => {
                            const s = STATUS[u.status];
                            const width =
                                u.status === "expired"
                                    ? 0
                                    : Math.max(
                                          4,
                                          Math.min(
                                              100,
                                              (u.days / WINDOW_DAYS) * 100,
                                          ),
                                      );

                            return (
                                <li key={u.id}>
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="truncate font-medium text-night-900 dark:text-cream-50">
                                            {u.name}
                                        </span>
                                        <span
                                            className={`shrink-0 text-xs font-medium ${s.text}`}
                                        >
                                            {daysLabel(u)}
                                        </span>
                                    </div>
                                    <div
                                        role="progressbar"
                                        aria-label={`مدت باقی‌مانده قرارداد ${u.name}`}
                                        aria-valuemin={0}
                                        aria-valuemax={WINDOW_DAYS}
                                        aria-valuenow={Math.max(
                                            0,
                                            Math.min(WINDOW_DAYS, u.days),
                                        )}
                                        className="relative mt-2 h-2 rounded-full bg-night-700/10 dark:bg-cream-50/10"
                                    >
                                        <div
                                            className={`dash-bar absolute inset-y-0 start-0 rounded-full ${s.fill}`}
                                            style={{
                                                "--dash-w": `${width}%`,
                                                "--i": i,
                                            }}
                                        />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </ChartCard>
        </div>
    );
}
