// app/dashboard/admin/users/UserList.jsx

import { almarai, estedad } from "@/app/_fonts/fonts";
import { getContractState, CONTRACT_TONE_CLASSES } from "@/_lib/contract";
import { parseContractFilter } from "@/_lib/contractFilter";
import { getUsers, getCurrentProfile } from "@/_lib/services/profile-service";
import { FaUsers } from "react-icons/fa";
import Pagination from "./Pagination";
import UserActionsMenu from "./userActionMenu/UserActionsMenu";
import Image from "next/image";

const LIMIT = 10;

const MUTED = "text-night-700/55 dark:text-cream-50/55";

const TH =
    "whitespace-nowrap bg-amber-800/10 border-y border-s border-amber-800/30 px-2 py-3 text-center text-xs text-amber-900 first:rounded-s-xl last:rounded-e-xl last:border-e dark:border-amber-200/20 dark:bg-amber-800/25 dark:text-amber-200";

// زیر xl هر سلول بخشی از کارت است، از xl به بالا سلول جدول
const TD =
    "min-w-0 text-center xl:border-y xl:border-cream-200 xl:bg-white xl:px-3 xl:py-3.5 xl:align-middle xl:transition-colors xl:first:rounded-s-xl xl:first:border-s xl:last:rounded-e-xl xl:last:border-e xl:group-hover:bg-amber-50 dark:xl:border-night-700 dark:xl:bg-night-900 dark:xl:group-hover:bg-night-800";

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
});

function formatDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

// فقط ارقام فارسی می‌شوند؛ خط تیره، اسلش و حروف دست‌نخورده می‌مانند
const toPersianDigits = (value) =>
    String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const ROLE_MAP = {
    admin: {
        label: "مدیر",
        className:
            "bg-amber-800/10 text-amber-800 ring-amber-800/30 dark:bg-amber-800/25 dark:text-amber-200",
    },
    user: {
        label: "کاربر عادی",
        className:
            "bg-night-700/5 text-night-700 ring-night-700/20 dark:bg-cream-50/10 dark:text-cream-50 dark:ring-cream-50/20",
    },
    CommercialSpecialist: {
        label: "کارشناس امور مالی و قراردادها",
        className:
            "bg-blue-50 text-blue-700 ring-blue-700/30 dark:bg-blue-800/20 dark:text-blue-300",
    },
    MaintenanceSpecialist: {
        label: "کارشناس تعمیرات و تکنسین",
        className:
            "bg-violet-50 text-violet-700 ring-violet-700/30 dark:bg-violet-800/20 dark:text-violet-300",
    },
};

const STATUS_MAP = {
    draft: {
        label: "پیش‌نویس",
        tone: "text-amber-600 dark:text-amber-400",
        note: "در انتظار تایید",
    },
    active: {
        label: "فعال",
        tone: "text-emerald-600 dark:text-emerald-400",
    },
    expired: { label: "منقضی‌شده", tone: "text-red-600 dark:text-red-400" },
    cancelled: {
        label: "لغوشده",
        tone: "text-rose-600 dark:text-rose-400",
        note: "ابطال شده",
    },
};

// برای قرارداد active وضعیت بر اساس تاریخ محاسبه می‌شود
function getStatus(contract) {
    if (!contract) return null;

    if (contract.status === "active") {
        const now = Date.now();
        const end = new Date(contract.end_date).getTime();

        if (!Number.isNaN(end) && now > end) {
            const days = Math.floor((now - end) / 86400000);
            return {
                label: "منقضی‌شده",
                note:
                    days === 0
                        ? "امروز تمام شد"
                        : `${days.toLocaleString("fa-IR")} روز پیش`,
                tone: CONTRACT_TONE_CLASSES.expired,
            };
        }

        const start = new Date(contract.start_date).getTime();
        if (!Number.isNaN(start) && now < start) {
            const days = Math.ceil((start - now) / 86400000);
            return {
                label: "شروع نشده",
                note: `${days.toLocaleString("fa-IR")} روز تا شروع`,
                tone: CONTRACT_TONE_CLASSES.started,
            };
        }

        const state = getContractState(contract.start_date, contract.end_date);
        if (state) {
            return {
                label: state.label,
                note: state.note,
                tone: CONTRACT_TONE_CLASSES[state.tone],
            };
        }
    }

    return STATUS_MAP[contract.status] ?? null;
}

// درصد سپری‌شده از مدت قرارداد فعال
function getProgress(contract) {
    if (contract?.status !== "active") return null;
    const start = Date.parse(contract.start_date);
    const end = Date.parse(contract.end_date);
    if (!(end > start)) return null;
    const ratio = (Date.now() - start) / (end - start);
    return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
}

function Cell({ label, className = "", children }) {
    return (
        <td className={`${TD} ${className}`}>
            {label && (
                <span className={`mb-1.5 block text-[11px] xl:hidden ${MUTED}`}>
                    {label}
                </span>
            )}
            {children}
        </td>
    );
}

export default async function UserList({ searchParams }) {
    const resolvedParams = await searchParams;
    const currentProfile = await getCurrentProfile();

    const page = Math.max(1, Number(resolvedParams?.page) || 1);
    const contractFilter = parseContractFilter(resolvedParams?.contract);
    const excludeAdmins = currentProfile?.role === "CommercialSpecialist";

    let result;
    try {
        result = await getUsers({
            page,
            limit: LIMIT,
            contractFilter,
            excludeAdmins,
        });
    } catch (error) {
        return (
            <div className="w-full rounded-xl border border-red-600/20 bg-red-600/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400 sm:text-sm">
                خطا در دریافت اطلاعات کاربران. لطفا صفحه را رفرش کنید و درصورت
                برطرف نشدن با پشتیبان تماس بگیرید.
            </div>
        );
    }

    const { users, total, totalPages } = result;
    const from = (page - 1) * LIMIT;

    return (
        <div className={`space-y-3 ${estedad.className}`}>
            <p className="w-fit rounded-full border border-amber-800/30 bg-amber-800/10 px-4 py-1.5 text-sm text-amber-800 dark:bg-amber-800/25 dark:text-amber-300">
                مجموع {total.toLocaleString("fa-IR")} کاربر
            </p>

            {users.length === 0 ? (
                <div
                    className={`flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-200 bg-white px-6 py-16 dark:border-night-700 dark:bg-night-900 ${MUTED}`}
                >
                    <FaUsers className="h-8 w-8 opacity-60" />
                    <p className="text-sm">
                        {contractFilter
                            ? "کاربری با این وضعیت قرارداد یافت نشد."
                            : "هیچ کاربری یافت نشد."}
                    </p>
                </div>
            ) : (
                <div className="xl:overflow-x-auto">
                    <table className="block w-full text-sm xl:table xl:border-separate xl:border-spacing-x-0 xl:border-spacing-y-2">
                        <thead
                            className={`hidden xl:table-header-group ${estedad.className}`}
                        >
                            <tr>
                                <th className={TH}>ردیف</th>
                                <th className={TH}>کاربر</th>
                                <th className={TH}>شماره قرارداد</th>
                                <th className={TH}>تاریخ قرارداد</th>
                                <th className={TH}>وضعیت قرارداد</th>
                                <th className={`${TH} w-96`}>نقش</th>
                                <th className={TH}>وضعیت حساب</th>
                                <th className={TH}>عملیات</th>
                            </tr>
                        </thead>

                        <tbody className="grid gap-3 md:grid-cols-2 xl:table-row-group">
                            {users.map((user, index) => {
                                const fullName = `${user.first_name ?? ""} ${
                                    user.last_name ?? ""
                                }`.trim();
                                const role =
                                    ROLE_MAP[user.role] || ROLE_MAP.user;
                                const contract = user.latest_contract || null;
                                const status = getStatus(contract);
                                const progress = getProgress(contract);

                                return (
                                    <tr
                                        key={user.id}
                                        className="group relative grid grid-cols-2 content-start gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm dark:border-night-700 dark:bg-night-900 xl:table-row xl:border-0 xl:bg-transparent xl:shadow-none dark:xl:bg-transparent"
                                    >
                                        <td
                                            className={`${TD} hidden w-14 text-center text-xs xl:table-cell ${MUTED}`}
                                        >
                                            {(from + index + 1).toLocaleString(
                                                "fa-IR",
                                            )}
                                        </td>

                                        <Cell className="col-span-2 px-10 xl:px-3">
                                            <div className="flex items-center gap-3">
                                                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-800/10 text-amber-800 border border-amber-800/20 dark:border-amber-200/40 dark:bg-amber-800/30 dark:text-amber-200">
                                                    {user.avatar_url ? (
                                                        <Image
                                                            src={
                                                                user.avatar_url
                                                            }
                                                            alt={fullName}
                                                            className="object-cover"
                                                            sizes="44px"
                                                            fill
                                                        />
                                                    ) : (
                                                        <span aria-hidden="true">
                                                            {user.first_name?.charAt(
                                                                0,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-night-900 dark:text-cream-50">
                                                        {fullName || "—"}
                                                    </p>
                                                    {/* <p
                                                        className={`mt-0.5 truncate text-xs ${MUTED}`}
                                                    >
                                                        {user.job_title || "—"}
                                                    </p> */}
                                                </div>
                                            </div>
                                        </Cell>

                                        <Cell label="شماره قرارداد">
                                            {contract?.contract_number ? (
                                                <span
                                                    dir="ltr"
                                                    className="inline-block whitespace-nowrap rounded-md border-amber-800/40 px-2.5 py-1 text-xs font-semibold tabular-nums text-night-900 dark:border-amber-200/30 dark:text-cream-50"
                                                >
                                                    {toPersianDigits(
                                                        contract.contract_number,
                                                    )}
                                                </span>
                                            ) : (
                                                <span className={MUTED}>—</span>
                                            )}
                                        </Cell>

                                        <Cell
                                            label="تاریخ قرارداد"
                                            className="order-1 col-span-2"
                                        >
                                            {contract ? (
                                                <div className="xl:mx-auto xl:w-52">
                                                    <div className="flex justify-between gap-3 whitespace-nowrap text-night-900 dark:text-cream-50">
                                                        {[
                                                            [
                                                                "شروع",
                                                                contract.start_date,
                                                            ],
                                                            [
                                                                "پایان",
                                                                contract.end_date,
                                                            ],
                                                        ].map(
                                                            ([title, date]) => (
                                                                <div
                                                                    key={title}
                                                                    className="flex items-center gap-1"
                                                                >
                                                                    <p
                                                                        className={`block text-[0.6rem] ${MUTED}`}
                                                                    >
                                                                        {title}:
                                                                    </p>
                                                                    <p
                                                                        className={`block text-xs`}
                                                                    >
                                                                        {formatDate(
                                                                            date,
                                                                        ) ||
                                                                            "—"}
                                                                    </p>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>

                                                    {progress !== null && (
                                                        <>
                                                            <div
                                                                className={`mt-2 h-1.5 overflow-hidden rounded-full bg-night-700/10 dark:bg-cream-50/10 ${status?.tone}`}
                                                            >
                                                                <div
                                                                    className="h-full rounded-full bg-current"
                                                                    style={{
                                                                        width: `${progress}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                            {/* <p
                                                                className={`mt-1 text-[11px] ${MUTED}`}
                                                            >
                                                                {progress.toLocaleString(
                                                                    "fa-IR",
                                                                )}
                                                                ٪ سپری‌شده
                                                            </p> */}
                                                        </>
                                                    )}
                                                </div>
                                            ) : (
                                                <span
                                                    className={`text-xs ${MUTED}`}
                                                >
                                                    قراردادی ثبت نشده
                                                </span>
                                            )}
                                        </Cell>

                                        <Cell label="وضعیت قرارداد">
                                            {status ? (
                                                <div className="text-xs">
                                                    <p
                                                        className={`flex items-center justify-center gap-1.5 font-semibold ${status.tone}`}
                                                    >
                                                        <span className="h-2 w-2 shrink-0 rounded-full bg-current" />
                                                        {status.label}
                                                    </p>
                                                    {status.note && (
                                                        <p
                                                            className={`mt-1 ${MUTED}`}
                                                        >
                                                            {status.note}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className={MUTED}>—</span>
                                            )}
                                        </Cell>

                                        <Cell
                                            label="نقش"
                                            className="order-2"
                                        >
                                            <span
                                                className={`inline-block rounded-sm px-4 py-1 text-[0.6rem] ring-1 ring-inset ${role.className}`}
                                            >
                                                {role.label}
                                            </span>
                                        </Cell>

                                        <Cell
                                            label="وضعیت حساب"
                                            className="order-2"
                                        >
                                            <span
                                                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    user.is_active
                                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-800/20 dark:text-emerald-300"
                                                        : "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                                                }`}
                                            >
                                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                {user.is_active
                                                    ? "فعال"
                                                    : "غیرفعال"}
                                            </span>
                                        </Cell>

                                        <td
                                            className={`${TD} absolute end-3 top-3 text-center xl:static`}
                                        >
                                            <div className="flex justify-center">
                                                <UserActionsMenu
                                                    user={user}
                                                    isCurrentUser={false}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Pagination
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}
