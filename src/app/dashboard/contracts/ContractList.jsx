// app/dashboard/contracts/ContractList.jsx
import { almarai } from "@/app/_fonts/fonts";
import Accordion from "@/app/components/Accordion";
import PersianNumber from "@/app/components/PersianNumber";
import ProformaCard from "@/app/components/ProformaCard";
import { getContracts } from "@/_lib/services/contract-service";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { getProformasByContract } from "@/_lib/services/proforma-service";
import { getSupabase } from "@/_lib/services/_shared";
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
    FaTools,
} from "react-icons/fa";

function formatDay(dateString, timeZone = "UTC") {
    if (!dateString) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone,
    }).format(new Date(dateString));
}

function formatDateTime(dateString) {
    if (!dateString) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tehran",
    }).format(new Date(dateString));
}

function formatRial(value) {
    if (value === null || value === undefined) return "—";
    return `${Number(value).toLocaleString("fa-IR")} ریال`;
}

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
    expired: {
        label: "منقضی‌شده",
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

function DetailItem({ label, children }) {
    return (
        <div className="flex flex-col gap-1 rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800">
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
    if (!equipment || equipment.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-3 py-4 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/50">
                تجهیزاتی برای این قرارداد ثبت نشده.
            </p>
        );
    }
    return (
        <div className="overflow-x-auto rounded-lg border border-cream-300 dark:border-night-700">
            <table className="w-full min-w-[640px] border-collapse text-xs">
                <thead className="bg-amber-800/15 text-night-900 dark:bg-night-800 dark:text-cream-50">
                    <tr>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            نوع دستگاه
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            تعداد
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            کاربری
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            ظرفیت (نفر)
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            ظرفیت (کیلوگرم)
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            تعداد توقف
                        </th>
                        <th className="border border-cream-300 px-3 py-2.5 text-center font-semibold dark:border-night-700">
                            نوع درب
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {equipment.map((eq, idx) => (
                        <tr
                            key={eq.id ?? idx}
                            className="odd:bg-white even:bg-amber-800/5 dark:odd:bg-night-900/40 dark:even:bg-night-800/60"
                        >
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {eq.device_type || "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {eq.quantity != null
                                    ? Number(eq.quantity).toLocaleString(
                                          "fa-IR",
                                      )
                                    : "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {USAGE_LABEL[eq.usage_type] || "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {eq.capacity_persons != null
                                    ? Number(
                                          eq.capacity_persons,
                                      ).toLocaleString("fa-IR")
                                    : "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {eq.capacity_kg != null
                                    ? Number(eq.capacity_kg).toLocaleString(
                                          "fa-IR",
                                      )
                                    : "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {eq.stops_count != null
                                    ? Number(eq.stops_count).toLocaleString(
                                          "fa-IR",
                                      )
                                    : "—"}
                            </td>
                            <td className="border border-cream-300 px-3 py-2 text-center text-night-900 dark:border-night-700 dark:text-cream-50">
                                {DOOR_LABEL[eq.door_type] || "—"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default async function ContractList({ searchParams }) {
    const resolvedParams = await searchParams;

    const statusParam = resolvedParams?.status;
    const status = statusParam && statusParam !== "all" ? statusParam : null;
    const page = Number(resolvedParams?.page) || 1;
    const limit = 5;

    const profile = await getCurrentProfile();
    const viewerRole = profile?.role ?? "user";
    const canDelete = ["admin", "CommercialSpecialist"].includes(viewerRole);

    let result;
    try {
        result = await getContracts({ page, limit, status });
    } catch (error) {
        console.error("ContractList:", error);
        return <div className="p-6 text-red-500">خطا در دریافت قراردادها.</div>;
    }

    const { contracts } = result;

    const proformasByContract = {};
    await Promise.all(
        contracts.map(async (c) => {
            try {
                proformasByContract[c.id] = await getProformasByContract(c.id);
            } catch {
                proformasByContract[c.id] = [];
            }
        }),
    );

    const supabase = await getSupabase();
    const equipmentByContract = {};
    await Promise.all(
        contracts.map(async (c) => {
            try {
                const { data } = await supabase
                    .from("contract_equipment")
                    .select("*")
                    .eq("contract_id", c.id);
                equipmentByContract[c.id] = data ?? [];
            } catch {
                equipmentByContract[c.id] = [];
            }
        }),
    );

    const userIds = [...new Set(contracts.map((c) => c.user_id))];
    const customerByUserId = {};
    if (userIds.length > 0) {
        try {
            const { data } = await supabase
                .from("profiles")
                .select(
                    "id, first_name, last_name, national_id, phone, address",
                )
                .in("id", userIds);
            for (const p of data ?? []) {
                customerByUserId[p.id] = p;
            }
        } catch {
            // ignore
        }
    }

    return (
        <div className="space-y-3 sm:space-y-4">
            {contracts.map((contract) => {
                const statusInfo = STATUS_MAP[contract.status] || {
                    ...STATUS_MAP.draft,
                    label: contract.status,
                };
                const customerName =
                    `${contract.profiles?.first_name ?? ""} ${
                        contract.profiles?.last_name ?? ""
                    }`.trim() || "کاربر نامشخص";
                const phone = contract.profiles?.phone;
                const initial = contract.profiles?.first_name?.charAt(0) || "?";
                const serviceLabel =
                    contract.service_level === "other"
                        ? contract.other_service_level || SERVICE_LEVELS.other
                        : SERVICE_LEVELS[contract.service_level] || "—";
                const proformas = proformasByContract[contract.id] || [];
                const equipment = equipmentByContract[contract.id] || [];
                const customer = customerByUserId[contract.user_id] || {
                    first_name: contract.profiles?.first_name,
                    last_name: contract.profiles?.last_name,
                    phone: contract.profiles?.phone,
                };
                const contractNumberLabel = contract.contract_number
                    ? `قرارداد شماره ${Number(
                          contract.contract_number,
                      ).toLocaleString("fa-IR")}`
                    : "قرارداد بدون شماره";

                return (
                    <Accordion
                        key={contract.id}
                        summary={
                            <>
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-y-0 start-0 w-0.5 ${statusInfo.stripe}`}
                                />

                                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                    {initial}
                                </span>

                                <span className="block min-w-0">
                                    <span className="flex items-center gap-2 truncate text-base text-night-900 dark:text-cream-50">
                                        {customerName}
                                    </span>
                                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-night-700/70 dark:text-cream-50/60">
                                        <FaFileContract className="shrink-0" />
                                        <span className="truncate">
                                            سطح خدمات: {serviceLabel}
                                        </span>
                                    </span>
                                </span>

                                <span className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium ${statusInfo.classes}`}
                                    >
                                        {statusInfo.icon} {statusInfo.label}
                                    </span>

                                    <span className="flex flex-col gap-1 text-[11px] text-night-700/70 dark:text-cream-50/60">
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
                            </>
                        }
                    >
                        <div>
                            {/* هدر اطلاعات */}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-amber-800/10 px-4 py-3 text-xs text-night-700/80 sm:px-5 dark:bg-night-900/30 dark:text-cream-50/70">
                                <h3
                                    className={`${almarai.className} text-sm font-bold text-night-900 dark:text-cream-50`}
                                >
                                    {contractNumberLabel}
                                </h3>

                                {phone && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <FaPhoneAlt className="text-[11px]" />
                                        <a
                                            href={`tel:${phone}`}
                                            dir="ltr"
                                            className="hover:underline"
                                        >
                                            <PersianNumber value={phone} />
                                        </a>
                                    </span>
                                )}

                                <span className="inline-flex items-center gap-1.5">
                                    <FaRegClock />
                                    ثبت در {formatDateTime(contract.created_at)}
                                </span>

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
                                    {contract.discount_percent !== null &&
                                    contract.discount_percent !== undefined
                                        ? `${Number(
                                              contract.discount_percent,
                                          ).toLocaleString("fa-IR")} ریال`
                                        : "—"}
                                </DetailItem>
                                {/* <DetailItem label="مبلغ ماهیانه">
                                    {formatRial(contract.monthly_total)}
                                </DetailItem> */}
                                <DetailItem label="مبلغ کل قرارداد">
                                    {formatRial(contract.total_amount)}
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
                                <div className="rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800">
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
                                    تجهیزات (
                                    {equipment.length.toLocaleString("fa-IR")})
                                </h4>
                                <EquipmentTable equipment={equipment} />
                            </div>

                            {/* دکمه‌های تایید/ابطال */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <ContractActions
                                    contractId={contract.id}
                                    currentStatus={contract.status}
                                    viewerRole={viewerRole}
                                />
                            </div>

                            {/* پیش‌فاکتورها — با کارت */}
                            <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                    <FaFileInvoiceDollar className="h-4 w-4" />
                                    پیش‌فاکتورها (
                                    {proformas.length.toLocaleString("fa-IR")})
                                </h4>
                                {proformas.length === 0 ? (
                                    <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-3 py-4 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/50">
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
