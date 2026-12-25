// app/dashboard/contracts/ContractList.jsx
import { almarai } from "@/app/_fonts/fonts";
import Accordion from "@/app/components/Accordion";
import PersianNumber from "@/app/components/PersianNumber";
import ProformaCard from "@/app/components/ProformaCard";
import ReceiptCard from "@/app/components/ReceiptCard";
import { getContracts } from "@/_lib/services/contract-service";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import {
    RECEIPT_ALLOWED_CONTRACT_STATUSES,
    RECEIPT_MANAGER_ROLES,
    getBalanceState,
} from "@/_lib/receipt";
import Link from "next/link";
import ContractActions from "./ContractActions";
import ContractMenu from "./ContractMenu";
import {
    FaCheckCircle,
    FaFileContract,
    FaPhoneAlt,
    FaRegCalendarAlt,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
    FaFileInvoiceDollar,
    FaMoneyBillWave,
    FaTools,
} from "react-icons/fa";

const PROFORMA_ALLOWED_CONTRACT_STATUSES = ["active"];
const PROFORMA_MANAGER_ROLES = ["admin", "CommercialSpecialist"];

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

function formatDay(dateString) {
    if (!dateString) return "—";
    return dayFormatter.format(new Date(dateString));
}

function formatDateTime(dateString) {
    if (!dateString) return "—";
    return dateTimeFormatter.format(new Date(dateString));
}

function formatRial(value) {
    if (value === null || value === undefined) return "—";
    return `${Number(value).toLocaleString("fa-IR")} ریال`;
}

// ─── نقشه‌ها ─────────────────────────────────────────────────
const STATUS_MAP = {
    draft: {
        label: "پیش‌نویس",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300",
        stripe: "bg-amber-500/80 border border-amber-600",
    },
    active: {
        label: "فعال",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300",
        stripe: "bg-emerald-600/80 border border-emerald-600",
    },
    finished: {
        label: "پایان‌یافته",
        icon: <FaRegClock className="text-xs" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:border-slate-400/40 dark:text-slate-300",
        stripe: "bg-slate-500/80 border border-slate-600",
    },
    cancelled: {
        label: "لغوشده",
        icon: <FaTimesCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300",
        stripe: "bg-rose-500/80 border border-rose-600",
    },
};

const SERVICE_LEVELS = {
    standard: "استاندارد",
    advanced: "پیشرفته",
    gold: "طلایی",
    other: "سایر",
};

const USAGE_LABEL = {
    residential: "مسکونی",
    commercial: "تجاری",
};

const DOOR_LABEL = {
    automatic: "اتوماتیک",
    semi_automatic: "نیمه‌اتوماتیک",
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

const TH_CLASS =
    "border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700";

const TD_CLASS =
    "border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50";

function formatNumber(value) {
    return value != null ? Number(value).toLocaleString("fa-IR") : "—";
}

// ─── کامپوننت‌های کوچک ──────────────────────────────────────
function DetailItem({ label, children }) {
    return (
        <div className="bg-cream-50 dark:bg-night-700/30 border border-red-400/30 dark:border-night-700 flex flex-col gap-1 rounded-lg px-3 py-2.5">
            <dt className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="text-sm font-medium text-night-900 dark:text-cream-50 break-words">
                {children || "—"}
            </dd>
        </div>
    );
}

function EquipmentTable({ equipment }) {
    if (equipment.length === 0) {
        return (
            <p className="rounded-sm border-dashed border border-red-400/30 dark:border-white/20 bg-cream-50 dark:bg-night-700/30 px-3 py-4 text-center text-xs text-night-700/60 dark:text-cream-50/50">
                تجهیزاتی برای این قرارداد ثبت نشده.
            </p>
        );
    }

    return (
        <div className="overflow-x-auto rounded-sm border border-cream-300 dark:border-night-700">
            <table className="w-full min-w-[640px] border-collapse text-xs">
                <thead className="bg-cream-50 dark:bg-night-950 border border-red-400/30 dark:border-night-700 text-night-900 dark:text-cream-50">
                    <tr>
                        {EQUIPMENT_HEADERS.map((header) => (
                            <th
                                key={header}
                                className={TH_CLASS}
                            >
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {equipment.map((eq) => (
                        <tr
                            key={eq.id}
                            className="odd:bg-cream-50 even:bg-cream-100 dark:odd:bg-night-700/70 dark:even:bg-night-700/90"
                        >
                            <td className={TD_CLASS}>
                                {eq.device_type || "—"}
                            </td>
                            <td className={TD_CLASS}>
                                {formatNumber(eq.quantity)}
                            </td>
                            <td className={TD_CLASS}>
                                {USAGE_LABEL[eq.usage_type] || "—"}
                            </td>
                            <td className={TD_CLASS}>
                                {formatNumber(eq.capacity_persons)}
                            </td>
                            <td className={TD_CLASS}>
                                {formatNumber(eq.capacity_kg)}
                            </td>
                            <td className={TD_CLASS}>
                                {formatNumber(eq.stops_count)}
                            </td>
                            <td className={TD_CLASS}>
                                {DOOR_LABEL[eq.door_type] || "—"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ─── کامپوننت اصلی ──────────────────────────────────────────
export default async function ContractList({ searchParams }) {
    const resolvedParams = await searchParams;

    const statusParam = resolvedParams?.status;
    const status = statusParam && statusParam !== "all" ? statusParam : null;
    const q = resolvedParams?.q?.trim() || null;
    const page = Math.max(1, Number(resolvedParams?.page) || 1);
    const limit = 5;

    let profile;
    let result;
    try {
        [profile, result] = await Promise.all([
            getCurrentProfile(),
            getContracts({ page, limit, status, q }),
        ]);
    } catch (error) {
        console.error("ContractList:", error);
        return <div className="p-6 text-red-500">خطا در دریافت قراردادها.</div>;
    }

    const viewerRole = profile?.role ?? "user";
    const canDelete = ["admin", "CommercialSpecialist"].includes(viewerRole);
    const canAddReceipt = RECEIPT_MANAGER_ROLES.includes(viewerRole);
    const canAddProforma = PROFORMA_MANAGER_ROLES.includes(viewerRole);
    const { contracts } = result;

    return (
        <div className="space-y-3 sm:space-y-4 ">
            {contracts.map((contract) => {
                const statusInfo = STATUS_MAP[contract.status] || {
                    ...STATUS_MAP.draft,
                    label: contract.status,
                };
                const customer = contract.profiles ?? {};
                const proformas = contract.proformas ?? [];
                const equipment = contract.contract_equipment ?? [];
                const receipts = contract.receipts ?? [];

                const balance =
                    contract.balance === null || contract.balance === undefined
                        ? null
                        : Number(contract.balance);
                const balanceState = getBalanceState(balance);
                const paidTotal = receipts.reduce(
                    (sum, r) => sum + Number(r.amount ?? 0),
                    0,
                );

                const canReceive =
                    canAddReceipt &&
                    RECEIPT_ALLOWED_CONTRACT_STATUSES.includes(
                        contract.status,
                    ) &&
                    balance !== null &&
                    balance > 0;

                const canCreateProforma =
                    canAddProforma &&
                    PROFORMA_ALLOWED_CONTRACT_STATUSES.includes(
                        contract.status,
                    );

                // راهنمای پیش‌فاکتور (فقط برای مدیران وقتی قرارداد active نیست)
                const showProformaGuide = canAddProforma && !canCreateProforma;

                // راهنمای وصولی (فقط برای مدیران وقتی قرارداد active/finished نیست)
                const showReceiptGuide =
                    canAddReceipt &&
                    !RECEIPT_ALLOWED_CONTRACT_STATUSES.includes(
                        contract.status,
                    ) &&
                    balance !== null;

                const customerName =
                    `${customer.first_name ?? ""} ${
                        customer.last_name ?? ""
                    }`.trim() || "کاربر نامشخص";
                const phone = customer.phone;
                const initial = customer.first_name?.charAt(0) || "?";
                const serviceLabel =
                    contract.service_level === "other"
                        ? contract.other_service_level || SERVICE_LEVELS.other
                        : SERVICE_LEVELS[contract.service_level] || "—";
                const contractNumberLabel = contract.contract_number
                    ? `قرارداد شماره ${Number(
                          contract.contract_number,
                      ).toLocaleString("fa-IR")}`
                    : "قرارداد بدون شماره";

                return (
                    <Accordion
                        key={contract.id}
                        summary={
                            <div className="flex items-center justify-center gap-1">
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-y-0 start-0 w-0.5 ${statusInfo.stripe}`}
                                />

                                <span className="relative ml-2 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 sm:font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                    {initial}
                                </span>

                                <span className="flex flex-col min-w-0">
                                    <span className="flex items-center gap-2 truncate text-sm sm:text-base text-night-900 dark:text-cream-50">
                                        {customerName}
                                    </span>
                                    <h3
                                        className={`mt-1 text-sm text-night-800 dark:text-white/50`}
                                    >
                                        {contractNumberLabel}
                                    </h3>
                                </span>

                                <span className="col-span-3 mr-auto flex items-center justify-between gap-4 border-t border-cream-300/70 sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                    <span
                                        className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-sm border px-1 sm:px-2.5 py-1 text-[0.5rem] sm:text-[11px] sm:font-medium ${statusInfo.classes}`}
                                    >
                                        {statusInfo.icon} {statusInfo.label}
                                    </span>

                                    <span className="flex flex-col text-[0.6rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                                        <span className="inline-flex items-center gap-1.5">
                                            <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                            از {formatDay(contract.start_date)}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                            تا {formatDay(contract.end_date)}
                                        </span>
                                    </span>
                                </span>
                            </div>
                        }
                    >
                        <div className="border border-black/40 dark:border-white/40 bg-white dark:bg-black">
                            {/* هدر اطلاعات */}
                            <div className="flex items-center gap-x-5 gap-y-2 bg-amber-800/10 px-4 py-3 text-xs text-night-700/80 sm:px-5 dark:bg-night-900/30 dark:text-cream-50/70">
                                <span className="flex items-center gap-1 text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                                    <span className="truncate flex items-center gap-1">
                                        <FaPhoneAlt className="text-[0.8rem]" />
                                        شماره تماس:
                                    </span>
                                </span>

                                {phone && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <a
                                            href={`tel:${phone}`}
                                            dir="ltr"
                                            className="hover:underline"
                                        >
                                            <PersianNumber value={phone} />
                                        </a>
                                    </span>
                                )}

                                <div className="border-l w-full flex justify-end border-cream-300 px-4 py-3 sm:px-5 dark:border-night-700">
                                    <ContractActions
                                        contractId={contract.id}
                                        currentStatus={contract.status}
                                        viewerRole={viewerRole}
                                    />
                                </div>

                                {/* <span className="inline-flex items-center gap-1.5">
                                    <FaRegClock />
                                    ثبت در {formatDateTime(contract.created_at)}
                                </span> */}

                                <span className="mr-auto">
                                    <ContractMenu
                                        contract={contract}
                                        customer={customer}
                                        equipment={equipment}
                                        canDelete={canDelete}
                                    />
                                </span>
                            </div>

                            {/* اطلاعات کامل قرارداد — گرید ۵تایی */}
                            <dl className="grid grid-cols-2 gap-3 bg-amber-800/10 px-3 py-4 sm:grid-cols-3 sm:px-5 lg:grid-cols-5 dark:bg-night-900/50">
                                <DetailItem label="مدت قرارداد">
                                    {contract.duration_months
                                        ? `${contract.duration_months.toLocaleString(
                                              "fa-IR",
                                          )} ماه`
                                        : "—"}
                                </DetailItem>
                                <DetailItem label="سطح خدمات">
                                    {serviceLabel}
                                </DetailItem>
                                <DetailItem label="قیمت واحد">
                                    {formatRial(contract.unit_price)}
                                </DetailItem>
                                <DetailItem label="تخفیف">
                                    {formatRial(contract.discount_percent)}
                                </DetailItem>
                                <DetailItem label="مبلغ کل قرارداد">
                                    {formatRial(contract.total_amount)}
                                </DetailItem>
                                <DetailItem label="مانده حساب">
                                    {balanceState ? (
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className={balanceState.text}>
                                                {formatRial(balance)}
                                            </span>
                                            <span
                                                className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${balanceState.classes}`}
                                            >
                                                {balanceState.label}
                                            </span>
                                        </span>
                                    ) : (
                                        "—"
                                    )}
                                </DetailItem>
                                <DetailItem label="تاریخ شروع">
                                    {formatDay(contract.start_date)}
                                </DetailItem>
                                <DetailItem label="تاریخ پایان">
                                    {formatDay(contract.end_date)}
                                </DetailItem>
                                <DetailItem label="تاریخ ثبت">
                                    {formatDateTime(contract.created_at)}
                                </DetailItem>
                                <DetailItem label="تاریخ بروزرسانی">
                                    {formatDateTime(contract.updated_at)}
                                </DetailItem>
                            </dl>

                            {/* آدرس — یک سطر کامل */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <div className="bg-cream-50 dark:bg-night-700/30 border border-red-400/30 dark:border-night-700 rounded-lg px-3 py-2.5">
                                    <dt className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                                        آدرس
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-night-900 dark:text-cream-50">
                                        {contract.address || "—"}
                                    </dd>
                                </div>
                            </div>

                            {/* تجهیزات */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                    <FaTools className="h-4 w-4" />
                                    تجهیزات (&nbsp;
                                    {equipment.length.toLocaleString("fa-IR")} )
                                </h4>
                                <EquipmentTable equipment={equipment} />
                            </div>

                            {/* دکمه‌های تایید/ابطال */}

                            {/* پیش‌فاکتورها */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                        <FaFileInvoiceDollar className="h-4 w-4" />
                                        پیش‌فاکتورها (
                                        {proformas.length.toLocaleString(
                                            "fa-IR",
                                        )}
                                        )
                                    </h4>
                                    {canCreateProforma ? (
                                        <Link
                                            href={`/dashboard/proforma/new?contract=${contract.id}`}
                                            className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-3 py-1 text-xs font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                                        >
                                            + ثبت پیش‌فاکتور
                                        </Link>
                                    ) : showProformaGuide ? (
                                        <span className="text-[11px] text-night-700/50 dark:text-cream-50/50">
                                            برای ثبت پیش‌فاکتور، قرارداد باید
                                            تایید شده باشد
                                        </span>
                                    ) : null}
                                </div>

                                {proformas.length === 0 ? (
                                    <p className="rounded-sm border-dashed border border-red-400/30 dark:border-white/20 bg-cream-50 dark:bg-night-700/30 px-3 py-4 text-center text-xs text-night-700/60   dark:text-cream-50/50">
                                        برای این قرارداد پیش‌فاکتوری ثبت نشده.
                                    </p>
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
                            </div>

                            {/* وصولی‌ها */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                        <FaMoneyBillWave className="h-4 w-4" />
                                        وصولی‌ها (
                                        {receipts.length.toLocaleString(
                                            "fa-IR",
                                        )}
                                        )
                                    </h4>
                                    {canReceive ? (
                                        <Link
                                            href={`/dashboard/receipts/new?contract=${contract.id}`}
                                            className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-3 py-1 text-xs font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                                        >
                                            + ثبت وصولی
                                        </Link>
                                    ) : showReceiptGuide ? (
                                        <span className="text-[11px] text-night-700/50 dark:text-cream-50/50">
                                            برای ثبت وصولی، قرارداد باید تایید
                                            شده باشد
                                        </span>
                                    ) : null}
                                </div>

                                {receipts.length > 0 && (
                                    <p className="mb-3 text-xs text-night-700/70 dark:text-cream-50/60">
                                        جمع وصولی‌ها:{" "}
                                        <span className="font-medium text-night-900 dark:text-cream-50">
                                            {formatRial(paidTotal)}
                                        </span>
                                    </p>
                                )}

                                {receipts.length === 0 ? (
                                    <p className="rounded-sm border-dashed border border-red-400/30 dark:border-white/20 bg-cream-50 dark:bg-night-700/30 px-3 py-4 text-center text-xs text-night-700/60 dark:text-cream-50/50">
                                        برای این قرارداد وصولی‌ای ثبت نشده.
                                    </p>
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
                            </div>
                        </div>
                    </Accordion>
                );
            })}

            {contracts.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaFileContract />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ قراردادی یافت نشد.
                    </p>
                </div>
            )}
        </div>
    );
}
