// app/dashboard/users/[id]/UserContracts.jsx
import { almarai } from "@/app/_fonts/fonts";
import Accordion from "@/app/components/Accordion";
import { getContractsByUser } from "@/_lib/services/contract-service";
import { getProformasByContract } from "@/_lib/services/proforma-service";
import { getSupabase } from "@/_lib/services/_shared";
import ContractActions from "../../contracts/ContractActions";
import ProformaActions from "../../proforma/ProformaActions";
import ContractMenu from "./ContractMenu";
import {
    FaCheckCircle,
    FaFileContract,
    FaRegCalendarAlt,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
    FaFileInvoiceDollar,
    FaTools,
} from "react-icons/fa";
import ProformaCard from "@/app/components/ProformaCard";

function formatDay(d) {
    if (!d) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    }).format(new Date(d));
}

function formatDateTime(d) {
    if (!d) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tehran",
    }).format(new Date(d));
}

function fmt(n) {
    if (n === null || n === undefined) return "—";
    return `${Number(n).toLocaleString("fa-IR")} ریال`;
}

const SERVICE_LABEL = {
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

const C_STATUS = {
    draft: {
        label: "پیش‌نویس",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        stripe: "bg-amber-500/80 border border-amber-600",
    },
    active: {
        label: "فعال",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        stripe: "bg-emerald-600/80 border border-emerald-600",
    },
    expired: {
        label: "منقضی",
        icon: <FaRegClock className="text-xs" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500/80 border border-slate-600",
    },
    cancelled: {
        label: "لغوشده",
        icon: <FaTimesCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        stripe: "bg-rose-500/80 border border-rose-600",
    },
};

const P_STATUS = {
    pending: {
        label: "در انتظار",
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    approved: {
        label: "تاییدشده",
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    rejected: {
        label: "ردشده",
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
    cancelled: {
        label: "ابطال‌شده",
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
    },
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

// جدول تجهیزات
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

export default async function UserContracts({ userId, viewerRole }) {
    let contracts;
    try {
        contracts = await getContractsByUser(userId);
    } catch {
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                خطا در دریافت قراردادها.
            </div>
        );
    }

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

    let customer = null;
    try {
        const { data } = await supabase
            .from("profiles")
            .select("first_name, last_name, national_id, phone, address")
            .eq("id", userId)
            .single();
        customer = data;
    } catch {
        customer = null;
    }

    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaFileContract />
                قراردادها ( {contracts.length.toLocaleString("fa-IR")} )
            </h2>

            {contracts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-4 py-6 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-900 dark:text-cream-50/60">
                    قراردادی برای این کاربر ثبت نشده.
                </p>
            ) : (
                <div className="space-y-3">
                    {contracts.map((c) => {
                        const st = C_STATUS[c.status] || {
                            label: c.status,
                            icon: null,
                            classes:
                                "border-slate-500/40 bg-slate-500/10 text-slate-700",
                            stripe: "bg-slate-500/80 border border-slate-600",
                        };
                        const proformas = proformasByContract[c.id] || [];
                        const equipment = equipmentByContract[c.id] || [];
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
                                    <>
                                        <span
                                            aria-hidden="true"
                                            className={`absolute inset-y-0 start-0 w-0.5 ${st.stripe}`}
                                        />
                                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                            <FaFileContract />
                                        </span>
                                        <span className="block min-w-0">
                                            <span className="flex items-center gap-2 truncate text-base text-night-900 dark:text-cream-50">
                                                {contractNumberLabel}
                                            </span>
                                            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-night-700/70 dark:text-cream-50/60">
                                                <FaRegCalendarAlt className="shrink-0" />
                                                <span className="truncate">
                                                    {formatDay(c.start_date)} تا{" "}
                                                    {formatDay(c.end_date)}
                                                </span>
                                            </span>
                                        </span>
                                        <span className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium ${st.classes}`}
                                            >
                                                {st.icon} {st.label}
                                            </span>
                                            <span className="flex flex-col gap-1 text-[11px] text-night-700/70 dark:text-cream-50/60">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <FaRegClock className="shrink-0" />
                                                    ثبت در{" "}
                                                    {formatDateTime(
                                                        c.created_at,
                                                    )}
                                                </span>
                                            </span>
                                            <ContractMenu
                                                contract={c}
                                                customer={customer}
                                                equipment={equipment}
                                                canDelete={[
                                                    "admin",
                                                    "CommercialSpecialist",
                                                ].includes(viewerRole)}
                                            />
                                        </span>
                                    </>
                                }
                            >
                                <div>
                                    {/* اطلاعات کامل قرارداد — گرید ۶تایی */}
                                    <dl className="grid grid-cols-2 gap-3 bg-amber-800/10 px-3 py-4 sm:grid-cols-3 sm:px-5 lg:grid-cols-5 dark:bg-night-900/50">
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
                                        <DetailItem label="قیمت واحد">
                                            {fmt(c.unit_price)}
                                        </DetailItem>
                                        <DetailItem label="تخفیف">
                                            {c.discount_percent !== null &&
                                            c.discount_percent !== undefined
                                                ? `${Number(
                                                      c.discount_percent,
                                                  ).toLocaleString("fa-IR")} ٪`
                                                : "—"}
                                        </DetailItem>
                                        <DetailItem label="مبلغ ماهیانه">
                                            {fmt(c.monthly_total)}
                                        </DetailItem>
                                        <DetailItem label="مبلغ کل قرارداد">
                                            {fmt(c.total_amount)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ شروع">
                                            {formatDay(c.start_date)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ پایان">
                                            {formatDay(c.end_date)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ ثبت">
                                            {formatDateTime(c.created_at)}
                                        </DetailItem>
                                        <DetailItem label="تاریخ بروزرسانی">
                                            {formatDateTime(c.updated_at)}
                                        </DetailItem>
                                    </dl>

                                    {/* آدرس — یک سطر کامل */}
                                    <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                        <div className="rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800">
                                            <dt className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                                                آدرس
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium text-night-900 dark:text-cream-50">
                                                {c.address || "—"}
                                            </dd>
                                        </div>
                                    </div>

                                    {/* تجهیزات */}
                                    <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                            <FaTools className="h-4 w-4" />
                                            تجهیزات (
                                            {equipment.length.toLocaleString(
                                                "fa-IR",
                                            )}
                                            )
                                        </h4>
                                        <EquipmentTable equipment={equipment} />
                                    </div>

                                    {/* دکمه‌های تایید/ابطال */}
                                    <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                        <ContractActions
                                            contractId={c.id}
                                            currentStatus={c.status}
                                            viewerRole={viewerRole}
                                        />
                                    </div>

                                    {/* پیش‌فاکتورها */}
                                    <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-4 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                                            <FaFileInvoiceDollar className="h-4 w-4" />
                                            پیش‌فاکتورها (
                                            {proformas.length.toLocaleString(
                                                "fa-IR",
                                            )}
                                            )
                                        </h4>
                                        {proformas.length === 0 ? (
                                            <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-3 py-4 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/50">
                                                برای این قرارداد پیش‌فاکتوری ثبت
                                                نشده.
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
                </div>
            )}
        </section>
    );
}
