// app/dashboard/_ui/primitives.jsx
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FaUser } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";
import { formatToday, greeting } from "@/_lib/jalali";

/* ───────── تنظیمات (مسیرها را با پروژه‌ی خودتان یکی کنید) ───────── */
export const CURRENCY = "ریال";
export const ROUTES = {
    users: "/dashboard/users",
    user: (id) => `/dashboard/users/${id}`,
    contracts: "/dashboard/contracts",
    proformas: "/dashboard/proforma",
    receipts: "/dashboard/receipts",
    myContracts: "/dashboard/my-contracts",
    myProformas: "/dashboard/my-proformas",
    myReceipts: "/dashboard/my-receipts",
};

/* ───────── فرمت اعداد ───────── */
export const nf = new Intl.NumberFormat("fa-IR");
export const nfYear = new Intl.NumberFormat("fa-IR", { useGrouping: false });
export const nfCompact = new Intl.NumberFormat("fa-IR", {
    notation: "compact",
    maximumFractionDigits: 1,
});
export const money = (v) =>
    `${nf.format(Math.round(Number(v) || 0))} ${CURRENCY}`;
export const fullName = (p) =>
    `${p?.first_name ?? ""} ${p?.last_name ?? ""}`.trim() || "—";

/* ───────── استایل‌های مشترک ───────── */
export const CARD =
    "rounded-lg sm:rounded-xl border border-amber-800/25 bg-amber-800/[0.04] shadow-md shadow-black/5 dark:border-night-700 dark:bg-night-800 dark:shadow-none";
export const INNER =
    "rounded-lg border border-amber-800/15 bg-white/70 dark:border-night-700 dark:bg-night-900/60";
export const MUTED = "text-night-700/60 dark:text-cream-50/60";
export const STRONG = "text-night-900 dark:text-cream-50";
export const ROW_H = "h-16"; // ارتفاع ثابت ردیف لیست‌ها: اسکلت و محتوا یکی می‌شوند
export const ROW = "flex h-16 items-center gap-2 rounded-xl border px-3";
export const ROW_NEUTRAL =
    "border-amber-800/15 bg-white/70 dark:border-night-700 dark:bg-night-900/60";

// کلاس‌ها کامل نوشته شده‌اند تا Tailwind همه را ببیند
export const TONES = {
    ok: {
        text: "text-emerald-700 dark:text-emerald-300",
        soft: "bg-emerald-500/10",
        border: "border-emerald-700/30 dark:border-emerald-300/30",
        bar: "bg-emerald-500",
        hex: "#10b981",
    },
    warning: {
        text: "text-amber-700 dark:text-amber-300",
        soft: "bg-amber-500/10",
        border: "border-amber-700/30 dark:border-amber-300/20",
        bar: "bg-amber-500",
        hex: "#f59e0b",
    },
    danger: {
        text: "text-red-600 dark:text-red-300",
        soft: "bg-red-500/10",
        border: "border-red-500/30 dark:border-red-300/30",
        bar: "bg-red-500",
        hex: "#ef4444",
    },
    info: {
        text: "text-blue-700 dark:text-blue-300",
        soft: "bg-blue-500/10",
        border: "border-blue-700/30 dark:border-blue-300/30",
        bar: "bg-blue-500",
        hex: "#3b82f6",
    },
    muted: {
        text: "text-slate-600 dark:text-slate-300",
        soft: "bg-slate-500/10",
        border: "border-slate-500/30",
        bar: "bg-slate-400",
        hex: "#94a3b8",
    },
    neutral: {
        text: "text-night-700 dark:text-cream-50",
        soft: "bg-night-700/10 dark:bg-cream-50/10",
        border: "border-night-700/20 dark:border-cream-50/20",
        bar: "bg-night-700/40",
        hex: "#64748b",
    },
};

export const METHOD_LABELS = {
    cash: "نقد",
    card: "کارت",
    pos: "کارت‌خوان",
    transfer: "انتقال بانکی",
    cheque: "چک",
    online: "پرداخت آنلاین",
    other: "سایر",
};

export const ROLE_LABELS = {
    admin: "مدیر",
    user: "کاربر عادی",
    CommercialSpecialist: "کارشناس امور مالی و قراردادها",
    MaintenanceSpecialist: "کارشناس تعمیرات و تکنسین",
};
const ROLE_BADGE = {
    admin: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    user: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
    CommercialSpecialist:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    MaintenanceSpecialist:
        "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
};

/* ───────── قالب صفحه و جایگاه‌ها ───────── */

export function DashboardFrame({ children }) {
    return (
        <div
            className={`${estedad.className} relative flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-white dark:bg-night-900`}
        >
            <div className="flex-1 overflow-auto overscroll-contain px-3 py-4 sm:px-5 sm:py-6">
                <div className="mx-auto grid w-full max-w-6xl grid-cols-12 gap-2 sm:gap-4">
                    {children}
                </div>
            </div>
        </div>
    );
}

export function Slot({ span, fallback = null, suspenseKey, children }) {
    return (
        <div className={`${span} min-w-0`}>
            <Suspense
                key={suspenseKey}
                fallback={fallback}
            >
                {children}
            </Suspense>
        </div>
    );
}

/* ───────── باکس ───────── */
export function Card({
    title,
    hint,
    icon: Icon,
    action,
    className = "",
    children,
}) {
    return (
        <section
            className={`dash-fade ${CARD} flex h-full flex-col p-4 sm:p-5 ${className}`}
        >
            <header className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3
                        className={`flex items-center gap-2 text-base leading-6 ${STRONG}`}
                    >
                        {Icon && (
                            <div className="flex justify-center items-center border border-amber-800/30 dark:border-white/30 w-9 h-9 bg-cream-100 dark:bg-night-700 rounded-full text-xs">
                                <Icon
                                    className="shrink-0 w-4 h-4"
                                    aria-hidden="true"
                                />
                            </div>
                        )}
                        <span className="truncate text-[1rem]">{title}</span>
                    </h3>
                    {hint && (
                        <p
                            className={`mt-0.5 text-[0.7rem] leading-5 ${MUTED}`}
                        >
                            {hint}
                        </p>
                    )}
                </div>
                {action}
            </header>
            {children}
        </section>
    );
}

export function SeeAll({ href, children = "مشاهده همه" }) {
    return (
        <Link
            href={href}
            className="shrink-0 text-[0.6rem] text-amber-800 underline-offset-4 duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-amber-300"
        >
            {children}
        </Link>
    );
}

export function EmptyState({ icon: Icon, children, className = "" }) {
    return (
        <div
            className={`flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-xs ${MUTED} ${className}`}
        >
            {/* {Icon && (
                <Icon
                    className="h-6 w-6 opacity-70"
                    aria-hidden="true"
                />
            )} */}
            <p className="max-w-xs leading-6">{children}</p>
        </div>
    );
}

export function LoadError({ className = "" }) {
    return (
        <div
            className={`${CARD} flex h-full min-h-28 items-center justify-center p-4 text-center text-xs ${MUTED} ${className}`}
        >
            بارگذاری این بخش ممکن نشد. صفحه را دوباره باز کنید.
        </div>
    );
}

/* ───────── اعداد ───────── */

export function Count({ value, className = "" }) {
    const n = Math.max(0, Math.round(Number(value) || 0));
    return (
        <span className={className}>
            <span className="sr-only">{nf.format(n)}</span>
            <span
                aria-hidden="true"
                className="dash-count"
                style={{ "--dash-target": n }}
            />
        </span>
    );
}

export function StatTile({
    icon: Icon,
    label,
    value,
    kind = "count",
    unit,
    sub,
    href,
    tone = "neutral",
}) {
    const t = TONES[tone] ?? TONES.neutral;

    const body = (
        <>
            <div
                className={`hidden sm:flex flex justify-center items-center border border-amber-800/30 dark:border-white/30 w-11 h-11 bg-cream-100 dark:bg-night-700 rounded-xl text-xs ${t.soft} ${t.text}`}
            >
                <Icon
                    className="h-5 w-5"
                    aria-hidden="true"
                />
            </div>
            <div className="min-w-0 flex-1">
                <p className={`truncate text-[0.6rem] sm:text-xs ${MUTED}`}>
                    {label}
                </p>
                <p
                    className={`mt-1 flex items-baseline gap-1.5 font-bold leading-none ${STRONG}`}
                >
                    {kind === "count" && (
                        <Count
                            value={value}
                            className="text-lg sm:text-2xl"
                        />
                    )}
                    {kind === "money" && (
                        <span
                            className="dash-reveal text-lg sm:text-2xl"
                            title={nf.format(Math.round(value))}
                        >
                            {nfCompact.format(value)}
                        </span>
                    )}
                    {kind === "text" && (
                        <span className="dash-reveal text-base sm:text-lg">
                            {value}
                        </span>
                    )}
                    {unit && (
                        <span className="text-[10px] sm:text-xs font-medium opacity-60">
                            {unit}
                        </span>
                    )}
                </p>
                {sub && (
                    <p
                        className={`mt-1.5 sm:mt-2 truncate text-[10px] sm:text-[11px] ${MUTED}`}
                    >
                        {sub}
                    </p>
                )}
            </div>
        </>
    );

    const shell = `dash-fade ${CARD} flex h-full min-h-20 sm:min-h-28 items-center gap-2 sm:gap-3 p-3 sm:p-4`;

    return href ? (
        <Link
            href={href}
            className={`${shell} transition-colors hover:bg-amber-800/10 focus-visible:outline-2 focus-visible:outline-amber-600 dark:hover:bg-night-700/60`}
        >
            {body}
        </Link>
    ) : (
        <div className={shell}>{body}</div>
    );
}

export function MiniStat({ label, value, unit, tone = "neutral" }) {
    const t = TONES[tone] ?? TONES.neutral;
    return (
        <div className={`${INNER} p-3`}>
            <p className={`text-xs ${MUTED}`}>&bull; {label}</p>
            <p className={`mt-1 break-words text-xs leading-6 ${t.text}`}>
                {value}&nbsp;
                {unit && (
                    <span className="ms-1 text-[0.6rem] opacity-70">
                        ({unit})
                    </span>
                )}
            </p>
        </div>
    );
}

export function Avatar({ src, name, size = 36, tone = "neutral" }) {
    const t = TONES[tone] ?? TONES.neutral;
    const initial = name?.trim()?.[0];
    return (
        <span
            style={{ width: size, height: size }}
            className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-bold ${t.soft} ${t.text} ${t.border}`}
        >
            {src ? (
                <Image
                    src={src}
                    alt=""
                    width={size}
                    height={size}
                    className="h-full w-full object-cover"
                />
            ) : (
                initial || <FaUser aria-hidden="true" />
            )}
        </span>
    );
}

/* ───────── هدر صفحه (همه‌ی نقش‌ها) ───────── */
export function DashboardHero({ profile, actions = [] }) {
    const name = fullName(profile);
    return (
        <header className={`dash-fade ${CARD} p-4 sm:p-6`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                    <Avatar
                        src={profile.avatar_url}
                        name={name}
                        size={64}
                        tone="warning"
                    />
                    <div className="min-w-0">
                        <p className={`text-xs ${MUTED}`}>
                            {greeting()}، امروز {formatToday()} است
                        </p>
                        <h1
                            className={`mt-0.5 truncate text-xl font-bold sm:text-2xl ${STRONG}`}
                        >
                            {name}
                        </h1>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    ROLE_BADGE[profile.role] ?? ROLE_BADGE.user
                                }`}
                            >
                                {ROLE_LABELS[profile.role] ?? "کاربر"}
                            </span>
                            {profile.job_title && (
                                <span className={`text-xs ${MUTED}`}>
                                    {profile.job_title}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {actions.length > 0 && (
                    <nav
                        aria-label="دسترسی سریع"
                        className="sm:hidden flex flex-wrap gap-2"
                    >
                        {actions.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className="inline-flex items-center gap-2 rounded-full border border-amber-800/25 bg-white/70 px-3.5 py-2 text-xs font-medium text-night-900 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-amber-600 dark:border-night-700 dark:bg-night-900/60 dark:text-cream-50 dark:hover:bg-night-900"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                )}
            </div>
        </header>
    );
}

/* ───────── اسکلت‌های مشترک ───────── */
export function Bone({ className = "" }) {
    return (
        <div
            aria-hidden="true"
            className={`animate-pulse rounded-lg bg-night-700/10 dark:bg-cream-50/10 ${className}`}
        />
    );
}

export function HeroSkeleton() {
    return (
        <div
            aria-hidden="true"
            className={`${CARD} min-h-[7.5rem] p-4 sm:p-6`}
        >
            <div className="flex items-center gap-4">
                <Bone className="h-16 w-16 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2.5">
                    <Bone className="h-3 w-48 max-w-full" />
                    <Bone className="h-6 w-40 max-w-full" />
                    <Bone className="h-4 w-28" />
                </div>
            </div>
        </div>
    );
}

export function StatTileSkeleton() {
    return (
        <div
            aria-hidden="true"
            className={`${CARD} flex h-full min-h-28 items-center gap-3 p-4`}
        >
            <Bone className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2.5">
                <Bone className="h-3 w-20" />
                <Bone className="h-6 w-16" />
                <Bone className="h-3 w-32 max-w-full" />
            </div>
        </div>
    );
}

/** هم‌اندازه با <Card>: عنوان h-6 + توضیح h-4 */
export function SkelCard({ className = "", children }) {
    return (
        <div
            aria-hidden="true"
            className={`${CARD} flex h-full flex-col p-4 sm:p-5 ${className}`}
        >
            <div className="mb-4 space-y-0.5">
                <Bone className="h-6 w-40 max-w-full" />
                <Bone className="h-4 w-56 max-w-full" />
            </div>
            {children}
        </div>
    );
}

export function ListSkeleton({ rows = 4, cols = 1, className = "" }) {
    return (
        <SkelCard className={className}>
            <div className={`grid gap-2 ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
                {Array.from({ length: rows }, (_, i) => (
                    <Bone
                        key={i}
                        className={`${ROW_H} rounded-xl`}
                    />
                ))}
            </div>
        </SkelCard>
    );
}

export function DonutSkeleton({ legend = 4 }) {
    return (
        <SkelCard>
            <Bone className="mx-auto aspect-square w-44 rounded-full sm:w-48" />
            <div className="mt-5 space-y-2.5">
                {Array.from({ length: legend }, (_, i) => (
                    <Bone
                        key={i}
                        className="h-4 w-full"
                    />
                ))}
            </div>
        </SkelCard>
    );
}
