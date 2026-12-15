// app/dashboard/admin/users/UserList.jsx — بازنویسی کامل

import { almarai, estedad } from "@/app/_fonts/fonts";
import { getContractState, CONTRACT_TONE_CLASSES } from "@/_lib/contract";
import { parseContractFilter } from "@/_lib/contractFilter";
import { getUsers, getCurrentProfile } from "@/_lib/services/profile-service";
import { FaUsers } from "react-icons/fa";
import Pagination from "./Pagination";
import UserActionsMenu from "./userActionMenu/UserActionsMenu";
import Image from "next/image";

const LIMIT = 10;

const TH =
    "px-5 py-3.5 text-sm text-right border-l border-white/40 whitespace-nowrap";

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

const ROLE_MAP = {
    admin: {
        label: "مدیر",
        className:
            "border border-amber-800/50 bg-amber-800/10 text-amber-800 dark:bg-amber-800/20 dark:text-amber-200",
    },
    user: {
        label: "کاربر عادی",
        className:
            "border border-night-700/50 bg-night-700/5 text-night-700 dark:bg-cream-50/10 dark:text-cream-50",
    },
    CommercialSpecialist: {
        label: "کارشناس امور مالی و قراردادها",
        className:
            "border border-blue-700/50 bg-blue-50 text-blue-700 dark:bg-blue-800/20 dark:text-blue-300",
    },
    MaintenanceSpecialist: {
        label: "کارشناس تعمیرات و تکنسین",
        className:
            "border border-violet-700/50 bg-violet-50 text-violet-700 dark:bg-violet-800/20 dark:text-violet-300",
    },
};

// نقشه‌ی وضعیت قرارداد (بر اساس contracts.status)
const STATUS_MAP = {
    draft: {
        label: "پیش‌نویس",
        tone: "text-amber-600 dark:text-amber-400",
        note: "در انتظار تایید",
    },
    active: {
        label: "فعال",
        tone: "text-emerald-600 dark:text-emerald-400",
        note: null, // از getContractState استفاده می‌شه
    },
    expired: {
        label: "منقضی‌شده",
        tone: "text-red-600 dark:text-red-400",
        note: null,
    },
    cancelled: {
        label: "لغوشده",
        tone: "text-rose-600 dark:text-rose-400",
        note: "ابطال شده",
    },
};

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
            <div className="w-full px-4 py-3 rounded-sm text-xs sm:text-sm font-medium text-red-500 border border-red-600/20 bg-red-600/10 shadow-sm">
                خطا در دریافت اطلاعات کاربران. لطفا صفحه را رفرش کنید و درصورت
                برطرف نشدن با پشتیبان تماس بگیرید.
            </div>
        );
    }

    const { users, total, totalPages } = result;
    const from = (page - 1) * LIMIT;

    return (
        <div className="space-y-4">
            <p className="w-fit rounded-full px-3 py-1 text-sm border border-amber-800/50 bg-amber-800/10 dark:bg-amber-800/30 text-amber-600 dark:text-amber-400">
                مجموع {total.toLocaleString("fa-IR")} کاربر
            </p>

            <div className="overflow-x-auto rounded-md border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-900">
                <table
                    className={`w-full min-w-[44rem] border border-white/5 text-sm ${estedad.className}`}
                >
                    <thead
                        className={`${almarai.className} bg-amber-800 text-cream-50 dark:bg-black dark:text-white border border-white/40`}
                    >
                        <tr>
                            <th className={`${TH} w-16`}>ردیف</th>
                            <th className={TH}>کاربر</th>
                            <th className={TH}>تاریخ قرارداد</th>
                            <th className={`${TH} hidden lg:table-cell`}>
                                وضعیت قرارداد
                            </th>
                            <th className={TH}>نقش</th>
                            <th className={TH}>وضعیت حساب</th>
                            <th className={`${TH} w-16`}>
                                <span>عملیات</span>
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((user, index) => {
                            const isCurrentUser = false;
                            const rowNumber = from + index + 1;
                            const fullName = `${user.first_name ?? ""} ${
                                user.last_name ?? ""
                            }`.trim();
                            const roleInfo =
                                ROLE_MAP[user.role] || ROLE_MAP.user;

                            // استفاده از latest_contract به‌جای profiles.contract_*
                            const contract = user.latest_contract || null;

                            // وضعیت: از STATUS_MAP برای draft/cancelled،
                            // از getContractState برای active (بر اساس تاریخ)
                            let statusLabel = null;
                            let statusNote = null;
                            let statusTone =
                                "text-night-700/40 dark:text-cream-50/40";

                            if (contract) {
                                const sm = STATUS_MAP[contract.status];
                                if (sm) {
                                    statusLabel = sm.label;
                                    statusTone = sm.tone;
                                    statusNote = sm.note;
                                }

                                // برای active: از getContractState استفاده کن
                                if (contract.status === "active") {
                                    const state = getContractState(
                                        contract.start_date,
                                        contract.end_date,
                                    );
                                    if (state) {
                                        statusLabel = state.label;
                                        statusNote = state.note;
                                        statusTone =
                                            CONTRACT_TONE_CLASSES[state.tone];
                                    }
                                }
                            }

                            return (
                                <tr
                                    key={user.id}
                                    className="transition-colors odd:bg-white even:bg-amber-800/10 hover:bg-amber-800/20 dark:odd:bg-night-950/10 dark:even:bg-night-950/60 dark:hover:bg-night-800"
                                >
                                    <td className="whitespace-nowrap px-5 py-3.5 text-center text-xs text-night-700/70 dark:text-cream-50/70">
                                        {rowNumber.toLocaleString("fa-IR")}
                                    </td>

                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-sm font-bold text-blue-600 ring-1 border-sky-600 ring-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-900/40">
                                                {user.avatar_url ? (
                                                    <Image
                                                        src={user.avatar_url}
                                                        alt={fullName}
                                                        className="h-full w-full object-cover"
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
                                                <div className="flex items-center gap-2">
                                                    <span className="whitespace-nowrap font-medium text-night-900 dark:text-cream-50">
                                                        {fullName}
                                                    </span>
                                                </div>

                                                <p className="mt-0.5 whitespace-nowrap text-xs text-night-700/55 dark:text-cream-50/55">
                                                    {user.job_title || "—"}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-3.5">
                                        {contract ? (
                                            <div className="flex flex-col gap-1 text-xs">
                                                <span className="text-night-700/70 dark:text-cream-50/70">
                                                    شروع:{" "}
                                                    <span className="text-night-800 dark:text-cream-50">
                                                        {formatDate(
                                                            contract.start_date,
                                                        ) || "—"}
                                                    </span>
                                                </span>

                                                <span className="text-night-700/70 dark:text-cream-50/70">
                                                    پایان:{" "}
                                                    <span className="text-night-800 dark:text-cream-50">
                                                        {formatDate(
                                                            contract.end_date,
                                                        ) || "—"}
                                                    </span>
                                                </span>

                                                {contract.contract_number && (
                                                    <span className="mt-0.5 text-[11px] text-night-700/50 dark:text-cream-50/50">
                                                        شماره:{" "}
                                                        {Number(
                                                            contract.contract_number,
                                                        ).toLocaleString(
                                                            "fa-IR",
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-night-700/40 dark:text-cream-50/40">
                                                قراردادی ثبت نشده
                                            </span>
                                        )}
                                    </td>

                                    <td className="hidden whitespace-nowrap px-5 py-3.5 lg:table-cell">
                                        {contract && statusLabel ? (
                                            <div className="flex flex-col gap-0.5">
                                                <span
                                                    className={`text-xs font-medium ${statusTone}`}
                                                >
                                                    {statusLabel}
                                                </span>
                                                {statusNote && (
                                                    <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                                                        {statusNote}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-night-700/40 dark:text-cream-50/40">
                                                —
                                            </span>
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-3.5">
                                        <span
                                            className={`w-fit mx-auto flex justify-center rounded-full px-2.5 py-1 text-xs ${roleInfo.className}`}
                                        >
                                            {roleInfo.label}
                                        </span>
                                    </td>

                                    <td className="self-center justify-center px-5 py-3.5">
                                        <div
                                            className={`w-fit mx-auto flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                                                user.is_active
                                                    ? "border border-emerald-700/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-800/20 dark:text-emerald-300"
                                                    : "border border-red-700/50 bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                                            }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    user.is_active
                                                        ? "bg-emerald-600 animate-pulse"
                                                        : "bg-red-500 animate-pulse"
                                                }`}
                                            />

                                            {user.is_active
                                                ? "فعال"
                                                : "غیرفعال"}
                                        </div>
                                    </td>

                                    <td className="px-5 py-3.5 text-center">
                                        <UserActionsMenu
                                            user={user}
                                            isCurrentUser={isCurrentUser}
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {users.length === 0 && (
                    <div className="flex flex-col items-center gap-3 px-6 py-16 text-night-700/50 dark:text-cream-50/50">
                        <FaUsers className="h-8 w-8 opacity-60" />
                        <p className="text-sm">
                            {contractFilter
                                ? "کاربری با این وضعیت قرارداد یافت نشد."
                                : "هیچ کاربری یافت نشد."}
                        </p>
                    </div>
                )}
            </div>

            <Pagination
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}
