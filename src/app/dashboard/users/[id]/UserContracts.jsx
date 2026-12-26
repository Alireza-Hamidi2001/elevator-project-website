// app/dashboard/users/[id]/UserContracts.jsx
import { almarai } from "@/app/_fonts/fonts";
import Accordion from "@/app/components/Accordion";
import ProformaCard from "@/app/components/ProformaCard";
import ReceiptCard from "@/app/components/ReceiptCard";
import { getContractsByUser } from "@/_lib/services/contract-service";
import {
    RECEIPT_ALLOWED_CONTRACT_STATUSES,
    RECEIPT_MANAGER_ROLES,
    getBalanceState,
} from "@/_lib/receipt";
import Link from "next/link";
import ContractActions from "../../contracts/ContractActions";
import ContractMenu from "./ContractMenu";
import {
    FaCheckCircle,
    FaFileContract,
    FaMoneyBillWave,
    FaRegCalendarAlt,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
    FaFileInvoiceDollar,
    FaTools,
    FaMapMarkerAlt,
} from "react-icons/fa";

/* ──────────────────────────────────────────────────────────
   Constants
   ────────────────────────────────────────────────────────── */
const PROFORMA_MANAGER_ROLES = ["admin", "CommercialSpecialist"];
const PROFORMA_ALLOWED_CONTRACT_STATUSES = ["active"];

/* ──────────────────────────────────────────────────────────
   Formatters
   ────────────────────────────────────────────────────────── */
const dayFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
});

function formatDay(d) {
    return d ? dayFormatter.format(new Date(d)) : "—";
}

function formatDateTime(d) {
    return d ? dateTimeFormatter.format(new Date(d)) : "—";
}

function fmt(n) {
    if (n === null || n === undefined) return "—";
    return `${Number(n).toLocaleString("fa-IR")} ریال`;
}

function formatNumber(value) {
    return value != null ? Number(value).toLocaleString("fa-IR") : "—";
}

/* ──────────────────────────────────────────────────────────
   وضعیت واقعی قرارداد بر اساس end_date
   ────────────────────────────────────────────────────────── */
function getEffectiveStatus(c) {
    // اگه status از قبل cancelled/finished → همون
    if (c.status === "cancelled" || c.status === "finished") {
        return c.status;
    }

    // اگه end_date گذشته → expired
    if (c.end_date) {
        const end = new Date(c.end_date);
        end.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (end < today) return "expired";
    }

    // در غیر این صورت → status اصلی
    return c.status;
}

/* ──────────────────────────────────────────────────────────
   Labels
   ────────────────────────────────────────────────────────── */
const SERVICE_LABEL = {
    standard: "استاندارد",
    advanced: "پیشرفته",
    gold: "طلایی",
    other: "سایر",
};

const USAGE_LABEL = {
    residential: "مسکونی",
    commercial: "تجاری-اداری",
    medical: "مراکز درمانی",
    hotel: "هتل و مسافرخانه",
};

const DOOR_LABEL = {
    automatic: "اتوماتیک",
    semi_automatic: "نیمه‌اتوماتیک",
};

const C_STATUS = {
    draft: {
        label: "پیش‌نویس",
        icon: <FaRegCircle className="text-[10px]" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        stripe: "bg-amber-500",
    },
    active: {
        label: "فعال",
        icon: <FaCheckCircle className="text-[10px]" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        stripe: "bg-emerald-600",
    },
    expired: {
        label: "منقضی‌شده",
        icon: <FaRegClock className="text-[10px]" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500",
    },
    finished: {
        label: "پایان‌یافته",
        icon: <FaRegClock className="text-[10px]" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500",
    },
    cancelled: {
        label: "لغوشده",
        icon: <FaTimesCircle className="text-[10px]" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        stripe: "bg-rose-500",
    },
};

const EQUIPMENT_HEADERS = [
    "نوع دستگاه",
    "تعداد",
    "کاربری",
    "ظرفیت (نفر)",
    "ظرفیت (کیلوگرم)",
    "تعداد توقف",
    "نوع درب",
];

/* ──────────────────────────────────────────────────────────
   Small components
   ────────────────────────────────────────────────────────── */
function DetailItem({ label, className = "", children }) {
    return (
        <div
            className={`flex min-w-0 flex-col gap-0.5 rounded-sm border border-cream-300 bg-white px-3 py-2 dark:border-night-700 dark:bg-night-800 ${className}`}
        >
            <dt className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="break-words text-sm font-medium text-night-900 dark:text-cream-50">
                {children || "—"}
            </dd>
        </div>
    );
}

function SubSection({ icon, title, count, action, children }) {
    return (
        <div className="border-t border-cream-300 px-3 py-4 dark:border-night-700 sm:px-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-night-900 dark:text-cream-50">
                    <span
                        aria-hidden="true"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-night-700/5 text-xs text-night-700/60 dark:bg-cream-50/10 dark:text-cream-50/60"
                    >
                        {icon}
                    </span>
                    {title}
                    {count != null && (
                        <span className="rounded-full bg-night-700/5 px-2 py-0.5 text-[11px] font-normal text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                            {count.toLocaleString("fa-IR")}
                        </span>
                    )}
                </h4>
                {action}
            </div>
            {children}
        </div>
    );
}

function EmptyState({ children }) {
    return (
        <p className="rounded-sm border border-dashed border-cream-300 bg-white px-3 py-5 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/50">
            {children}
        </p>
    );
}

function EquipmentList({ equipment }) {
    if (equipment.length === 0) {
        return <EmptyState>تجهیزاتی برای این قرارداد ثبت نشده.</EmptyState>;
    }

    return (
        <>
            {/* موبایل */}
            <ul className="space-y-2 md:hidden">
                {equipment.map((eq, idx) => (
                    <li
                        key={eq.id ?? idx}
                        className="rounded-sm border border-cream-300 bg-white p-3 dark:border-night-700 dark:bg-night-800"
                    >
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-night-900 dark:text-cream-50">
                                {eq.device_type || "—"}
                            </span>
                            <span className="shrink-0 rounded-md bg-blue-600/10 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                                {formatNumber(eq.quantity)} عدد
                            </span>
                        </div>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                            {[
                                ["کاربری", USAGE_LABEL[eq.usage_type] || "—"],
                                ["نوع درب", DOOR_LABEL[eq.door_type] || "—"],
                                [
                                    "ظرفیت (نفر)",
                                    formatNumber(eq.capacity_persons),
                                ],
                                [
                                    "ظرفیت (کیلوگرم)",
                                    formatNumber(eq.capacity_kg),
                                ],
                                ["تعداد توقف", formatNumber(eq.stops_count)],
                            ].map(([k, v]) => (
                                <div
                                    key={k}
                                    className="flex flex-col"
                                >
                                    <dt className="text-[11px] text-night-700/55 dark:text-cream-50/50">
                                        {k}
                                    </dt>
                                    <dd className="font-medium text-night-900 dark:text-cream-50">
                                        {v}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </li>
                ))}
            </ul>

            {/* دسکتاپ */}
            <div className="hidden overflow-x-auto rounded-sm border border-cream-300 dark:border-night-700 md:block">
                <table className="w-full border-collapse text-xs">
                    <thead className="bg-night-700/5 text-night-900 dark:bg-night-900/60 dark:text-cream-50">
                        <tr>
                            {EQUIPMENT_HEADERS.map((header) => (
                                <th
                                    key={header}
                                    scope="col"
                                    className="px-3 py-2.5 text-center font-semibold"
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-300 dark:divide-night-700">
                        {equipment.map((eq, idx) => (
                            <tr
                                key={eq.id ?? idx}
                                className="bg-white text-center text-night-900 dark:bg-night-800 dark:text-cream-50"
                            >
                                <td className="px-3 py-2.5 font-medium">
                                    {eq.device_type || "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                    {formatNumber(eq.quantity)}
                                </td>
                                <td className="px-3 py-2.5">
                                    {USAGE_LABEL[eq.usage_type] || "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                    {formatNumber(eq.capacity_persons)}
                                </td>
                                <td className="px-3 py-2.5">
                                    {formatNumber(eq.capacity_kg)}
                                </td>
                                <td className="px-3 py-2.5">
                                    {formatNumber(eq.stops_count)}
                                </td>
                                <td className="px-3 py-2.5">
                                    {DOOR_LABEL[eq.door_type] || "—"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

/* ──────────────────────────────────────────────────────────
   Main
   ────────────────────────────────────────────────────────── */
export default async function UserContracts({ userId, viewerRole }) {
    let contracts;
    try {
        contracts = await getContractsByUser(userId);
    } catch (error) {
        console.error("UserContracts:", error);
        return (
            <div
                role="alert"
                className="rounded-md border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300"
            >
                خطا در دریافت قراردادها.
            </div>
        );
    }

    const canAddProforma = PROFORMA_MANAGER_ROLES.includes(viewerRole);
    const canDelete = RECEIPT_MANAGER_ROLES.includes(viewerRole);

    return (
        <section className="rounded-md border border-cream-300 bg-white p-3 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50 sm:mb-4">
                <FaFileContract
                    aria-hidden="true"
                    className="h-4 w-4 text-night-700/50 dark:text-cream-50/50"
                />
                قراردادها
                <span className="rounded-full bg-night-700/5 px-2 py-0.5 text-xs font-normal text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                    {contracts.length.toLocaleString("fa-IR")}
                </span>
            </h2>

            {contracts.length === 0 ? (
                <EmptyState>قراردادی برای این کاربر ثبت نشده.</EmptyState>
            ) : (
                <div className="space-y-3">
                    {contracts.map((c) => {
                        // ✅ وضعیت واقعی بر اساس end_date
                        const effectiveStatus = getEffectiveStatus(c);
                        const st = C_STATUS[effectiveStatus] || {
                            label: c.status,
                            icon: null,
                            classes:
                                "border-slate-500/40 bg-slate-500/10 text-slate-700",
                            stripe: "bg-slate-500",
                        };
                        const customer = c.profiles ?? null;
                        const proformas = c.proformas ?? [];
                        const equipment = c.contract_equipment ?? [];
                        const receipts = c.receipts ?? [];

                        const balance =
                            c.balance === null || c.balance === undefined
                                ? null
                                : Number(c.balance);
                        const balanceState = getBalanceState(balance);
                        const paidTotal = receipts.reduce(
                            (sum, r) => sum + Number(r.amount ?? 0),
                            0,
                        );

                        // ─── پیش‌فاکتور ───
                        const canCreateProforma =
                            canAddProforma &&
                            PROFORMA_ALLOWED_CONTRACT_STATUSES.includes(
                                effectiveStatus,
                            );
                        const showProformaGuide =
                            canAddProforma && !canCreateProforma;

                        // ─── وصولی ───
                        const canReceive =
                            canDelete &&
                            RECEIPT_ALLOWED_CONTRACT_STATUSES.includes(
                                effectiveStatus,
                            ) &&
                            balance !== null &&
                            balance > 0;

                        const showReceiptGuide =
                            canDelete &&
                            !RECEIPT_ALLOWED_CONTRACT_STATUSES.includes(
                                effectiveStatus,
                            ) &&
                            balance !== null;

                        const contractNumberLabel = c.contract_number
                            ? `قرارداد شماره ${Number(
                                  c.contract_number,
                              ).toLocaleString("fa-IR")}`
                            : "قرارداد بدون شماره";
                        const serviceLabel =
                            c.service_level === "other"
                                ? c.other_service_level || "سایر"
                                : SERVICE_LABEL[c.service_level] || "—";

                        return (
                            <Accordion
                                key={c.id}
                                summary={
                                    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
                                        <span
                                            aria-hidden="true"
                                            className={`absolute inset-y-0 start-0 w-1 ${st.stripe}`}
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-sky-700/30 bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                                        >
                                            <FaFileContract />
                                        </span>

                                        <span className="flex min-w-0 flex-1 flex-col">
                                            <span className="truncate text-sm font-semibold text-night-900 dark:text-cream-50 sm:text-base">
                                                {contractNumberLabel}
                                            </span>
                                            <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-night-700/70 dark:text-cream-50/60 sm:text-xs">
                                                <FaRegCalendarAlt className="shrink-0" />
                                                <span className="truncate">
                                                    {formatDay(c.start_date)} تا{" "}
                                                    {formatDay(c.end_date)}
                                                </span>
                                            </span>
                                        </span>

                                        <span className="flex items-center gap-2 sm:gap-3">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.classes}`}
                                            >
                                                {st.icon} {st.label}
                                            </span>
                                            <span className="hidden items-center gap-1 text-[11px] text-night-700/60 dark:text-cream-50/60 lg:flex">
                                                <FaRegClock className="shrink-0" />
                                                {formatDateTime(c.created_at)}
                                            </span>
                                            <ContractMenu
                                                contract={c}
                                                customer={customer}
                                                equipment={equipment}
                                                canDelete={canDelete}
                                            />
                                        </span>
                                    </div>
                                }
                            >
                                <div className="bg-cream-50/70 dark:bg-night-900/50">
                                    {/* اطلاعات قرارداد */}
                                    <dl className="grid grid-cols-2 gap-2.5 px-3 py-4 sm:grid-cols-3 sm:px-5 lg:grid-cols-4">
                                        <DetailItem label="مدت قرارداد">
                                            {c.duration_months
                                                ? `${c.duration_months.toLocaleString(
                                                      "fa-IR",
                                                  )} ماه`
                                                : "—"}
                                        </DetailItem>
                                        <DetailItem label="سطح خدمات">
                                            {serviceLabel}
                                        </DetailItem>
                                        <DetailItem label="تاریخ شروع">
                                            {formatDay(c.start_date)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ پایان">
                                            {formatDay(c.end_date)}
                                        </DetailItem>
                                        <DetailItem label="قیمت واحد">
                                            {fmt(c.unit_price)}
                                        </DetailItem>
                                        <DetailItem label="تخفیف">
                                            {fmt(c.discount_percent)}
                                        </DetailItem>
                                        <DetailItem label="مبلغ ماهیانه">
                                            {fmt(c.monthly_total)}
                                        </DetailItem>
                                        <DetailItem label="مبلغ کل قرارداد">
                                            <span className="font-bold">
                                                {fmt(c.total_amount)}
                                            </span>
                                        </DetailItem>
                                        <DetailItem
                                            label="مانده حساب"
                                            className="col-span-2"
                                        >
                                            {balanceState ? (
                                                <span className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={
                                                            balanceState.text
                                                        }
                                                    >
                                                        {fmt(balance)}
                                                    </span>
                                                    <span
                                                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${balanceState.classes}`}
                                                    >
                                                        {balanceState.label}
                                                    </span>
                                                </span>
                                            ) : (
                                                "—"
                                            )}
                                        </DetailItem>
                                        <DetailItem label="تاریخ ثبت">
                                            {formatDateTime(c.created_at)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ بروزرسانی">
                                            {formatDateTime(c.updated_at)}
                                        </DetailItem>
                                    </dl>

                                    {/* آدرس */}
                                    <SubSection
                                        icon={<FaMapMarkerAlt />}
                                        title="آدرس"
                                    >
                                        <p className="rounded-sm border border-cream-300 bg-white px-3 py-2.5 text-sm leading-7 text-night-900 dark:border-night-700 dark:bg-night-800 dark:text-cream-50">
                                            {c.address || "—"}
                                        </p>
                                    </SubSection>

                                    {/* تجهیزات */}
                                    <SubSection
                                        icon={<FaTools />}
                                        title="تجهیزات"
                                        count={equipment.length}
                                    >
                                        <EquipmentList equipment={equipment} />
                                    </SubSection>

                                    {/* دکمه‌های تایید/ابطال */}
                                    <div className="border-t border-cream-300 px-3 py-3 dark:border-night-700 sm:px-5">
                                        <ContractActions
                                            contractId={c.id}
                                            currentStatus={effectiveStatus}
                                            viewerRole={viewerRole}
                                        />
                                    </div>

                                    {/* پیش‌فاکتورها */}
                                    <SubSection
                                        icon={<FaFileInvoiceDollar />}
                                        title="پیش‌فاکتورها"
                                        count={proformas.length}
                                        action={
                                            canCreateProforma ? (
                                                <Link
                                                    href={`/dashboard/proforma/new?contract=${c.id}`}
                                                    className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-3 py-1 text-xs font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                                                >
                                                    + ثبت پیش‌فاکتور
                                                </Link>
                                            ) : showProformaGuide ? (
                                                <span className="text-[11px] text-night-700/50 dark:text-cream-50/50">
                                                    برای ثبت پیش‌فاکتور، قرارداد
                                                    باید تایید شده باشد
                                                </span>
                                            ) : null
                                        }
                                    >
                                        {proformas.length === 0 ? (
                                            <EmptyState>
                                                برای این قرارداد پیش‌فاکتوری ثبت
                                                نشده.
                                            </EmptyState>
                                        ) : (
                                            <div className="space-y-3">
                                                {proformas.map((p) => (
                                                    <ProformaCard
                                                        key={p.id}
                                                        proforma={p}
                                                        contractNumberLabel={
                                                            contractNumberLabel
                                                        }
                                                        viewerRole={viewerRole}
                                                        isOwner={false}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </SubSection>

                                    {/* وصولی‌ها */}
                                    <SubSection
                                        icon={<FaMoneyBillWave />}
                                        title="وصولی‌ها"
                                        count={receipts.length}
                                        action={
                                            canReceive ? (
                                                <Link
                                                    href={`/dashboard/receipts/new?contract=${c.id}`}
                                                    className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-3 py-1 text-xs font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                                                >
                                                    + ثبت وصولی
                                                </Link>
                                            ) : showReceiptGuide ? (
                                                <span className="text-[11px] text-night-700/50 dark:text-cream-50/50">
                                                    برای ثبت وصولی، قرارداد باید
                                                    تایید شده باشد
                                                </span>
                                            ) : null
                                        }
                                    >
                                        {receipts.length > 0 && (
                                            <p className="mb-3 text-xs text-night-700/70 dark:text-cream-50/60">
                                                جمع وصولی‌ها:{" "}
                                                <span className="font-semibold text-night-900 dark:text-cream-50">
                                                    {fmt(paidTotal)}
                                                </span>
                                            </p>
                                        )}

                                        {receipts.length === 0 ? (
                                            <EmptyState>
                                                برای این قرارداد وصولی‌ای ثبت
                                                نشده.
                                            </EmptyState>
                                        ) : (
                                            <div className="space-y-3">
                                                {receipts.map((r) => (
                                                    <ReceiptCard
                                                        key={r.id}
                                                        receipt={r}
                                                        contractNumberLabel={
                                                            contractNumberLabel
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </SubSection>
                                </div>
                            </Accordion>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
