// app/dashboard/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { estedad } from "@/app/_fonts/fonts";
import { IoIosWarning } from "react-icons/io";
import {
    FaUsers,
    FaHourglassHalf,
    FaFileContract,
    FaTicketAlt,
} from "react-icons/fa";

const CARD =
    "rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-900";
const MUTED = "text-night-700/55 dark:text-cream-50/55";

function KpiCardSkeleton({ icon: Icon, label }) {
    return (
        <div
            className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 flex items-center gap-3 p-4`}
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-night-800 text-night-700/70 dark:text-cream-50/70">
                <Icon
                    className="h-5 w-5"
                    aria-hidden="true"
                />
            </div>
            <div className="min-w-0 flex-1">
                <p className={`truncate text-xs ${MUTED}`}>{label}</p>
                <div className="mt-1">
                    <Skeleton
                        variant="text"
                        width={40}
                        height={22}
                    />
                </div>
            </div>
        </div>
    );
}

function ChartHeader({ title, subtitle, action }) {
    return (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
                <h3
                    className={`${estedad.className} text-lg text-night-900 dark:text-cream-50`}
                >
                    &bull; {title}
                </h3>
                {subtitle && (
                    <p className="flex items-center gap-1 mt-0.5 text-xs text-yellow-700 dark:text-yellow-300">
                        <IoIosWarning className="text-lg" />
                        {subtitle}
                    </p>
                )}
            </div>
            {action}
        </header>
    );
}

export default function Loading() {
    return (
        // 👇 همان wrapper ProfilePageContent: py-6 px-6 + h-[calc(100vh-4rem)]
        <div className="relative py-6 px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            {/* 👇 همان کارت اصلی ProfileCard */}
            <div
                className={`${estedad.className} overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-800`}
            >
                {/* بنر h-26 */}
                <div className="relative h-26 overflow-hidden bg-gray-100 dark:bg-night-900/40" />

                <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                    {/* آواتار + نام + نقش + شغل */}
                    <div className="relative -mt-12 flex flex-col items-center gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:gap-5">
                        <div className="relative shrink-0">
                            {/* آواتار: h-24 w-24 sm:h-28 sm:w-28 + ring-4 */}
                            <Skeleton
                                variant="circle"
                                width={112}
                                height={112}
                                className="ring-4 ring-white dark:ring-night-800"
                            />
                            {/* نشانگر فعال/غیرفعال: h-6 w-6 روی لبه آواتار */}
                            <span className="absolute bottom-1 left-1 h-6 w-6 rounded-full border-[3px] border-white dark:border-night-800 bg-gray-300 dark:bg-night-700" />
                        </div>

                        <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:items-start sm:pb-1 sm:text-right">
                            {/* نام: text-xl sm:text-3xl font-bold */}
                            <Skeleton
                                variant="text"
                                width={180}
                                height={30}
                            />
                            {/* نقش + شغل */}
                            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                <Skeleton
                                    variant="rect"
                                    width={56}
                                    height={22}
                                    className="rounded-full"
                                />
                                <Skeleton
                                    variant="text"
                                    width={90}
                                    height={14}
                                />
                            </div>
                        </div>
                    </div>

                    {/* خط جداکننده my-6 */}
                    <div className="my-6 h-px w-full bg-linear-to-l from-transparent via-night-700/10 to-transparent dark:via-cream-50/10" />

                    {/* ─────────── AdminDashboard ─────────── */}

                    {/* KPI: متن واقعی */}
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <KpiCardSkeleton
                            icon={FaUsers}
                            label="کل کاربران"
                        />
                        <KpiCardSkeleton
                            icon={FaHourglassHalf}
                            label="قرارداد رو به پایان"
                        />
                        <KpiCardSkeleton
                            icon={FaFileContract}
                            label="قرارداد منقضی‌شده"
                        />
                        <KpiCardSkeleton
                            icon={FaTicketAlt}
                            label="تیکت باز"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 mt-4">
                        {/* وضعیت قراردادها */}
                        <section
                            className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 p-4 sm:p-5 lg:col-span-2`}
                        >
                            <ChartHeader
                                title="وضعیت قراردادها"
                                subtitle="«رو به پایان» یعنی ۳۰ روز یا کمتر"
                            />
                            <div className="relative mx-auto h-52 w-full max-w-64 flex items-center justify-center">
                                <Skeleton
                                    variant="circle"
                                    width={180}
                                    height={180}
                                />
                            </div>
                            {/* لجند با متن واقعی */}
                            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                                {[
                                    { name: "عادی", color: "#10b981" },
                                    { name: "رو به پایان", color: "#f59e0b" },
                                    { name: "منقضی‌شده", color: "#ef4444" },
                                    {
                                        name: "بدون تاریخ پایان",
                                        color: "#94a3b8",
                                    },
                                ].map((d) => (
                                    <li
                                        key={d.name}
                                        className="flex items-center gap-2 text-night-700/70 dark:text-cream-50/70"
                                    >
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{ background: d.color }}
                                        />
                                        <span className="truncate">
                                            {d.name}
                                        </span>
                                        <span className="ms-auto">
                                            <Skeleton
                                                variant="text"
                                                width={20}
                                                height={12}
                                            />
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {/* قراردادهای نیازمند توجه */}
                        <section
                            className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 p-4 sm:p-5 lg:col-span-3`}
                        >
                            <ChartHeader
                                title="قراردادهای نیازمند توجه"
                                subtitle="کاربرانی که ۳۰ روز یا کمتر به پایان قراردادشان مانده یا قرارداد منقضی‌شده دارند"
                            />
                            <ul className="space-y-3">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <li
                                        key={i}
                                        className="rounded-lg border border-amber-800/20 bg-white/60 p-3 dark:border-night-700 dark:bg-night-800/60"
                                    >
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Skeleton
                                                    variant="circle"
                                                    width={32}
                                                    height={32}
                                                />
                                                <Skeleton
                                                    variant="text"
                                                    width={100}
                                                    height={14}
                                                />
                                            </div>
                                            <Skeleton
                                                variant="text"
                                                width={70}
                                                height={12}
                                            />
                                        </div>
                                        <Skeleton
                                            variant="rect"
                                            width="100%"
                                            height={6}
                                            className="mt-2.5 rounded-full"
                                        />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    {/* گزارش مالی */}
                    <section
                        className={`${CARD} shadow-lg shadow-black/10 dark:shadow-white/10 p-4 sm:p-5 mt-4`}
                    >
                        <ChartHeader
                            title="گزارش مالی"
                            subtitle="مبالغ به ریال · پرداخت‌ها به ماه صدور فاکتور نسبت داده می‌شوند"
                            action={
                                <div className="flex gap-2">
                                    <Skeleton
                                        variant="rect"
                                        width={100}
                                        height={34}
                                        className="rounded-lg"
                                    />
                                    <Skeleton
                                        variant="rect"
                                        width={100}
                                        height={34}
                                        className="rounded-lg"
                                    />
                                </div>
                            }
                        />

                        {/* SummaryStat: برچسب واقعی، مقدار Skeleton */}
                        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                            {[
                                {
                                    label: "تعداد فاکتورهای صادرشده",
                                    unit: "فاکتور",
                                },
                                { label: "مبلغ کل فاکتورها", unit: "ریال" },
                                { label: "مجموع پرداخت‌شده", unit: "ریال" },
                                { label: "وضعیت نهایی" },
                            ].map((s, i) => (
                                <div
                                    key={i}
                                    className="rounded-lg border border-amber-800/20 bg-white/60 p-3 dark:border-night-700 dark:bg-night-800/60"
                                >
                                    <p className={`text-xs ${MUTED}`}>
                                        &mdash; {s.label}
                                    </p>
                                    <div className="mt-1.5 flex items-center gap-1">
                                        <Skeleton
                                            variant="text"
                                            width="60%"
                                            height={18}
                                        />
                                        {s.unit && (
                                            <span className="ms-1 text-xs font-medium opacity-70">
                                                {s.unit}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* نمودار */}
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={256}
                            className="rounded-lg"
                        />

                        {/* لجند با متن واقعی */}
                        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-night-700/70 dark:text-cream-50/70">
                            <span className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                مبلغ فاکتورها
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                پرداخت‌شده
                            </span>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
