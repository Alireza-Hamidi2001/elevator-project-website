// app/components/ProfileCard.jsx
import {
    FaUser,
    FaPhone,
    FaIdCard,
    FaEnvelope,
    FaMapMarkerAlt,
    FaCalendarAlt,
} from "react-icons/fa";
import { estedad } from "../_fonts/fonts";
import PersianNumber from "./PersianNumber";
import AdminDashboard from "./AdminDashboard";
import CommercialDashboard from "./CommercialDashboard";
import Link from "next/link";
import { MdHome } from "react-icons/md";
import { getContractState } from "@/_lib/contract";
import Image from "next/image";

// ────────────────────────────────────────────────────────
// ثابت‌ها و توابع کمکی
// ────────────────────────────────────────────────────────
const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
});

function formatDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function getContractInfo(profile) {
    if (profile?.role !== "user" || !profile?.contract_end_date) {
        return {
            remainingDays: null,
            status: null,
            progress: null,
            totalDays: null,
            elapsedDays: null,
        };
    }

    const contract = getContractState(
        profile.contract_start_date,
        profile.contract_end_date,
    );
    if (!contract)
        return {
            remainingDays: null,
            status: null,
            progress: null,
            totalDays: null,
            elapsedDays: null,
        };

    let progress = null;
    let totalDays = null;
    let elapsedDays = null;

    if (profile.contract_start_date) {
        const startDate = new Date(profile.contract_start_date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(profile.contract_end_date);
        endDate.setHours(0, 0, 0, 0);
        const total = endDate - startDate;
        if (total > 0) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            progress = Math.min(
                100,
                Math.max(0, ((today - startDate) / total) * 100),
            );
            totalDays = Math.round(total / (1000 * 60 * 60 * 24));
            elapsedDays = Math.min(
                totalDays,
                Math.max(
                    0,
                    Math.round((today - startDate) / (1000 * 60 * 60 * 24)),
                ),
            );
        }
    }

    let status = contract.tone;
    if (status === "started") status = "ok";

    return {
        remainingDays: contract.remainingDays,
        status,
        progress,
        totalDays,
        elapsedDays,
    };
}

const CONTRACT_TONES = {
    expired: {
        badge: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300",
        text: "text-red-600 dark:text-red-300",
        fill: "bg-linear-to-l from-red-400 to-red-600 shadow-red-500/30",
        thumb: "border-red-500",
        ping: "bg-red-400/60",
    },
    warning: {
        badge: "border border-amber-700/40 dark:border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
        text: "text-amber-700 dark:text-amber-300",
        fill: "bg-linear-to-l from-amber-300 to-amber-500 shadow-amber-500/30",
        thumb: "border-amber-500",
        ping: "bg-amber-400/60",
    },
    ok: {
        badge: "border border-emerald-700/40 dark:border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
        text: "text-emerald-700 dark:text-emerald-300",
        fill: "bg-linear-to-l from-emerald-300 to-emerald-500 shadow-emerald-500/30",
        thumb: "border-emerald-500",
        ping: "bg-emerald-400/60",
    },
};

const PROGRESS_CSS = `
@property --contract-pct {
    syntax: "<integer>";
    inherits: false;
    initial-value: 0;
}

@keyframes contract-fill {
    from { width: 0; }
    to   { width: var(--contract-progress); }
}
@keyframes contract-count {
    from { --contract-pct: 0; }
    to   { --contract-pct: var(--contract-target); }
}
@keyframes contract-pop {
    from { scale: 0; }
    to   { scale: 1; }
}
@keyframes contract-shimmer-ltr {
    0%       { transform: translateX(-100%); }
    45%,100% { transform: translateX(250%); }
}
@keyframes contract-shimmer-rtl {
    0%       { transform: translateX(100%); }
    45%,100% { transform: translateX(-250%); }
}

.contract-fill {
    width: var(--contract-progress);
    animation: contract-fill 1.4s cubic-bezier(.22, 1, .36, 1) .15s both;
}
.contract-count {
    --contract-pct: var(--contract-target);
    counter-reset: contract-n var(--contract-pct);
    animation: contract-count 1.4s cubic-bezier(.22, 1, .36, 1) .15s both;
}
.contract-count::after {
    content: counter(contract-n, persian);
}
.contract-thumb {
    animation: contract-pop .45s cubic-bezier(.34, 1.56, .64, 1) 1.2s both;
}
.contract-shimmer {
    animation: contract-shimmer-ltr 4.5s ease-in-out 1.8s infinite both;
}
[dir="rtl"] .contract-shimmer {
    animation-name: contract-shimmer-rtl;
}

@media (prefers-reduced-motion: reduce) {
    .contract-fill,
    .contract-count,
    .contract-thumb {
        animation: none;
    }
    .contract-shimmer {
        display: none;
    }
}
`;

// 👈 برچسب نقش‌ها
const ROLE_LABELS = {
    admin: "مدیر",
    user: "کاربر عادی",
    CommercialSpecialist: "کارشناس امور مالی و قراردادها",
    MaintenanceSpecialist: "کارشناس تعمیرات و تکنسین",
};

const ROLE_BADGE_CLASSES = {
    admin: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    user: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
    CommercialSpecialist:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    MaintenanceSpecialist:
        "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
};

export default function ProfileCard({
    profile,
    adminStats = null,
    commercialStats = null,
}) {
    const fullName =
        `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() ||
        "نام و نام خانوادگی";

    // 👈 نقش از دیتابیس (سرور) خوانده می‌شود و قابل دستکاری در کلاینت نیست
    const role = profile?.role;
    const isAdmin = role === "admin";
    const isCommercial = role === "CommercialSpecialist";
    const isMaintenance = role === "MaintenanceSpecialist";
    const isUser = role === "user";

    const roleLabel = ROLE_LABELS[role] || "کاربر";
    const roleBadgeClass = ROLE_BADGE_CLASSES[role] || ROLE_BADGE_CLASSES.user;

    const isActive = profile?.is_active !== false;

    const { remainingDays, status, progress, totalDays, elapsedDays } =
        getContractInfo(profile);

    const tone = status ? CONTRACT_TONES[status] : null;
    const percent = progress !== null ? Math.round(progress) : null;
    const isRunning = status !== null && status !== "expired";

    const infoItems = [
        {
            icon: FaPhone,
            label: "شماره تلفن",
            value: profile?.phone,
            ltr: true,
            numeric: true,
        },
        {
            icon: FaIdCard,
            label: "کد ملی",
            value: profile?.national_id,
            numeric: true,
        },
        { icon: FaEnvelope, label: "ایمیل", value: profile?.email, ltr: true },
        {
            icon: FaMapMarkerAlt,
            label: "آدرس",
            value: profile?.address,
            fullWidth: true,
        },
    ];

    return (
        <div
            className={`${estedad.className} overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-800`}
        >
            {/* بنر */}
            <div className="relative h-26 overflow-hidden">
                <Link
                    href="/"
                    className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-xs font-medium text-night-800 backdrop-blur-sm transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:hidden dark:bg-night-900/50 dark:text-cream-50 dark:hover:bg-night-900"
                >
                    <MdHome
                        className="h-4 w-4"
                        aria-hidden="true"
                    />
                    صفحه اصلی
                </Link>
            </div>

            <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                {/* آواتار + نام */}
                <div className="relative -mt-12 flex flex-col items-center gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:gap-5">
                    <div className="relative shrink-0">
                        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full text-3xl font-bold text-amber-800/30 dark:text-white shadow-md shadow-black dark:shadow-white ring-4 ring-white sm:h-28 sm:w-28 dark:ring-night-800 bg-cream-50 dark:bg-night-900 border border-amber-800/30 dark:border-night-700">
                            {profile?.avatar_url ? (
                                <Image
                                    src={profile.avatar_url}
                                    alt={fullName}
                                    className="rounded-full h-full w-full object-cover"
                                    fill
                                />
                            ) : (
                                profile?.first_name?.[0] ?? (
                                    <FaUser aria-hidden="true" />
                                )
                            )}
                        </div>
                        <span
                            title={isActive ? "فعال" : "غیرفعال"}
                            className={`absolute bottom-1 left-1 h-6 w-6 rounded-full border-[3px] border-white dark:border-night-800 ${
                                isActive ? "bg-green-400" : "bg-red-400"
                            }`}
                        />
                    </div>

                    <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:items-start sm:pb-1 sm:text-right">
                        <h2
                            className={`${estedad.className} text-xl font-bold text-night-900 sm:text-3xl dark:text-cream-50`}
                        >
                            {fullName}
                        </h2>
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${roleBadgeClass}`}
                            >
                                {roleLabel}
                            </span>
                            {profile?.job_title && (
                                <span className="text-sm text-night-700/60 dark:text-cream-50/60">
                                    {profile.job_title}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="my-6 h-px w-full bg-linear-to-l from-transparent via-night-700/10 to-transparent dark:via-cream-50/10" />

                {/* ─── محتوای اصلی بر اساس نقش ─── */}

                {isAdmin && (
                    <>
                        {adminStats ? (
                            <AdminDashboard stats={adminStats} />
                        ) : (
                            <p className="rounded-xl border border-amber-800/30 bg-amber-800/5 p-4 text-center text-sm text-night-700/60 dark:border-night-700 dark:bg-night-900 dark:text-cream-50/60">
                                بارگذاری آمار ممکن نشد.
                            </p>
                        )}
                    </>
                )}

                {isCommercial && (
                    <>
                        {commercialStats ? (
                            <CommercialDashboard stats={commercialStats} />
                        ) : (
                            <p className="rounded-xl border border-amber-800/30 bg-amber-800/5 p-4 text-center text-sm text-night-700/60 dark:border-night-700 dark:bg-night-900 dark:text-cream-50/60">
                                بارگذاری آمار ممکن نشد.
                            </p>
                        )}
                    </>
                )}

                {(isUser || isMaintenance) && (
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {infoItems.map((item) => {
                            const Icon = item.icon;
                            const hasValue = Boolean(item.value);

                            return (
                                <div
                                    key={item.label}
                                    className={`group shadow-lg shadow-black/10 dark:shadow-white/10 flex items-start gap-3 p-3.5 rounded-xl border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-900 ${
                                        item.fullWidth ? "sm:col-span-2" : ""
                                    }`}
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-night-700/70 dark:text-cream-50/70 shadow-sm dark:bg-night-800 border border-cream-100 dark:border-night-700">
                                        <Icon
                                            className="group-hover:rotate-20 group-hover:scale-125 transition-all duration-200 h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <dt className="text-xs text-night-700/55 dark:text-cream-50/55">
                                            {item.label}
                                        </dt>
                                        <dd
                                            dir={
                                                item.ltr && hasValue
                                                    ? "ltr"
                                                    : undefined
                                            }
                                            className={`mt-1 break-words text-sm font-medium leading-6 ${
                                                item.ltr && hasValue
                                                    ? "text-right"
                                                    : ""
                                            } ${
                                                hasValue
                                                    ? "text-night-900 dark:text-cream-50"
                                                    : "text-night-700/40 dark:text-cream-50/40"
                                            }`}
                                        >
                                            {!hasValue ? (
                                                "—"
                                            ) : item.numeric ? (
                                                <PersianNumber
                                                    value={item.value}
                                                />
                                            ) : (
                                                item.value
                                            )}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                )}

                {/* قرارداد (فقط برای کاربر عادی) */}
                {isUser && (
                    <section className="mt-4 rounded-xl border border-amber-800/30 shadow-lg shadow-black/10 dark:shadow-white/10 bg-amber-800/5 p-4 sm:p-5 dark:border-night-700 dark:bg-night-900">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-sm text-night-900 dark:text-cream-50">
                                <FaCalendarAlt
                                    className="h-4 w-4 text-night-700/70 dark:text-cream-50/70"
                                    aria-hidden="true"
                                />
                                قرارداد
                            </h3>

                            {status && (
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${tone.badge}`}
                                >
                                    {status === "expired" ? (
                                        "قرارداد منقضی شده است"
                                    ) : (
                                        <>
                                            <PersianNumber
                                                value={remainingDays}
                                            />{" "}
                                            روز تا پایان قرارداد
                                        </>
                                    )}
                                </span>
                            )}
                        </div>

                        {progress !== null && (
                            <div className="mt-5">
                                <style
                                    dangerouslySetInnerHTML={{
                                        __html: PROGRESS_CSS,
                                    }}
                                />

                                <div className="flex items-end justify-between gap-3">
                                    <div
                                        aria-hidden="true"
                                        className={`flex items-baseline gap-1 font-bold ${tone.text}`}
                                    >
                                        <span
                                            className="contract-count text-3xl leading-none"
                                            style={{
                                                "--contract-target": percent,
                                            }}
                                        />
                                        <span className="text-lg leading-none">
                                            ٪
                                        </span>
                                        <span className="ms-1 text-xs font-medium text-night-700/55 dark:text-cream-50/55">
                                            سپری‌شده
                                        </span>
                                    </div>

                                    {totalDays !== null && (
                                        <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                                            <PersianNumber
                                                value={elapsedDays}
                                            />{" "}
                                            از{" "}
                                            <PersianNumber value={totalDays} />{" "}
                                            روز
                                        </p>
                                    )}
                                </div>

                                <div
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={percent}
                                    aria-label="پیشرفت زمان قرارداد"
                                    className="relative mt-4 h-3 rounded-full bg-night-700/10 dark:bg-cream-50/10"
                                >
                                    <div
                                        className={`contract-fill absolute inset-y-0 start-0 rounded-full shadow-md ${tone.fill}`}
                                        style={{
                                            "--contract-progress": `${progress}%`,
                                        }}
                                    >
                                        {isRunning && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-0 overflow-hidden rounded-full"
                                            >
                                                <span className="contract-shimmer absolute inset-y-0 start-0 w-2/5 bg-linear-to-r from-transparent via-white/60 to-transparent" />
                                            </span>
                                        )}

                                        <span
                                            aria-hidden="true"
                                            className="contract-thumb absolute end-0 top-1/2 h-5 w-5 -translate-y-1/2 ltr:translate-x-1/2 rtl:-translate-x-1/2"
                                        >
                                            {isRunning && (
                                                <span
                                                    className={`absolute inset-0 animate-ping rounded-full motion-reduce:hidden ${tone.ping}`}
                                                />
                                            )}
                                            <span
                                                className={`absolute inset-0 rounded-full border-[3px] bg-white shadow-md dark:bg-night-900 ${tone.thumb}`}
                                            />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-4 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                                    شروع قرارداد
                                </p>
                                <p className="mt-1 text-sm font-medium text-night-900 dark:text-cream-50">
                                    {formatDate(profile?.contract_start_date)}
                                </p>
                            </div>
                            <div className="text-end">
                                <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                                    پایان قرارداد
                                </p>
                                <p className="mt-1 text-sm font-medium text-night-900 dark:text-cream-50">
                                    {formatDate(profile?.contract_end_date)}
                                </p>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
