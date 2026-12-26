// app/dashboard/proforma/ProformaList.jsx
import Accordion from "@/app/components/Accordion";
import {
    FaCheckCircle,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
    FaBan,
    FaFileInvoiceDollar,
} from "react-icons/fa";
import { getProformas } from "@/_lib/services/proforma-service";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import ProformaMenu from "./ProformaMenu";

function formatRial(value) {
    if (value === null || value === undefined) return "—";
    return `${Number(value).toLocaleString("fa-IR")} ریال`;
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

const STATUS_MAP = {
    pending: {
        label: "در انتظار تایید",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        stripe: "bg-amber-500/80 border border-amber-600",
    },
    approved: {
        label: "تاییدشده",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        stripe: "bg-emerald-600/80 border border-emerald-600",
    },
    rejected: {
        label: "ردشده",
        icon: <FaTimesCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        stripe: "bg-rose-500/80 border border-rose-600",
    },
    cancelled: {
        label: "ابطال‌شده",
        icon: <FaBan className="text-xs" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500/80 border border-slate-600",
    },
};

function DetailItem({ label, children }) {
    return (
        <div className="flex flex-col gap-1 rounded-lg bg-cream-50 px-3 py-2.5 dark:bg-night-900/50">
            <dt className="text-[0.6rem] text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="text-[0.75rem] text-night-900 dark:text-cream-50">
                {children}
            </dd>
        </div>
    );
}

export default async function ProformaList({ searchParams }) {
    const resolvedParams = await searchParams;
    const statusParam = resolvedParams?.status;
    const status = statusParam && statusParam !== "all" ? statusParam : null;
    const q = resolvedParams?.q?.trim() || null;
    const page = Number(resolvedParams?.page) || 1;
    const limit = 10;

    const profile = await getCurrentProfile();
    const viewerRole = profile?.role ?? "user";

    let result;
    try {
        result = await getProformas({ page, limit, status, q });
    } catch (error) {
        console.error("ProformaList:", error);
        return (
            <div className="p-6 text-red-500">خطا در دریافت پیش‌فاکتورها.</div>
        );
    }

    const { proformas } = result;

    return (
        <div className="space-y-3 sm:space-y-4">
            {proformas.map((p) => {
                const statusInfo = STATUS_MAP[p.status] || {
                    ...STATUS_MAP.pending,
                    label: p.status,
                };
                const customerName =
                    `${p.profiles?.first_name ?? ""} ${
                        p.profiles?.last_name ?? ""
                    }`.trim() || "کاربر نامشخص";
                const contractNumberLabel = p.contracts?.contract_number
                    ? `${Number(p.contracts.contract_number).toLocaleString(
                          "fa-IR",
                      )}`
                    : "قرارداد بدون شماره";
                const proformaNumberLabel = p.proforma_number
                    ? `${Number(p.proforma_number).toLocaleString("fa-IR")}`
                    : "پیش‌فاکتور بدون شماره";
                const items = p.proforma_items ?? [];
                const hasVat = p.vat === true;
                // ✅ محاسبه: (unit_price - discount) × quantity
                const itemsSum = items.reduce(
                    (s, it) =>
                        s +
                        Math.max(
                            0,
                            (Number(it.unit_price || 0) -
                                Number(it.discount || 0)) *
                                Number(it.quantity || 0),
                        ),
                    0,
                );
                const vatAmount = hasVat ? Math.round(itemsSum * 0.1) : 0;

                return (
                    <Accordion
                        key={p.id}
                        summary={
                            <div className="flex items-center justify-start gap-0 sm:gap-3">
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-y-0 start-0 w-0.5 ${statusInfo.stripe}`}
                                />
                                <span className="relative ml-2 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 sm:font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                    <FaFileInvoiceDollar />
                                </span>
                                <span className="flex flex-col min-w-0">
                                    <span className="flex items-center gap-2 truncate text-[0.6rem] sm:text-base text-night-900 dark:text-cream-50">
                                        پیش فاکتور شماره {proformaNumberLabel} -
                                        <p className="opacity-60 text-xs">
                                            از قرارداد شماره{" "}
                                            {contractNumberLabel}
                                        </p>
                                    </span>
                                    <span className="flex items-center gap-1.5 text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                                        <div className="flex flex-col sm:flex-row sm:gap-2 truncate">
                                            <p>{customerName}</p>
                                        </div>
                                    </span>
                                </span>
                                <span className="col-span-3 mr-auto flex items-center justify-between gap-2 sm:gap-4 border-t border-cream-300/70 sm:col-span-1 sm:justify-end sm:border-0 sm:pt-0 dark:border-night-700/70">
                                    <span
                                        className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-sm border px-1 sm:px-2.5 py-1 text-[0.5rem] sm:text-[11px] sm:font-medium ${statusInfo.classes}`}
                                    >
                                        {statusInfo.icon} {statusInfo.label}
                                    </span>
                                    <span className="flex flex-col text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                                        <span className="inline-flex items-center gap-1.5">
                                            <FaRegClock className="shrink-0" />
                                            {formatDateTime(p.created_at)}
                                        </span>
                                    </span>
                                    <ProformaMenu
                                        proforma={{
                                            id: p.id,
                                            proforma_number: p.proforma_number,
                                            status: p.status,
                                            amount: p.amount,
                                            title: p.title,
                                            created_at: p.created_at,
                                            user_id: p.user_id,
                                            contract_id: p.contract_id,
                                            vat: hasVat,
                                            customer_name:
                                                `${
                                                    p.profiles?.first_name ?? ""
                                                } ${
                                                    p.profiles?.last_name ?? ""
                                                }`.trim() || "—",
                                            customer_phone:
                                                p.profiles?.phone ?? "",
                                            address: p.contracts?.address ?? "",
                                        }}
                                        viewerRole={viewerRole}
                                        isOwner={false}
                                        items={items}
                                    />
                                </span>
                            </div>
                        }
                    >
                        <div>
                            {/* اطلاعات اصلی */}
                            <dl className="grid grid-cols-3 gap-1 sm:gap-2 bg-amber-800/10 px-3 py-4 sm:grid-cols-6 sm:px-5 dark:bg-night-900/50">
                                <DetailItem label="شماره پیش فاکتور">
                                    {proformaNumberLabel}
                                </DetailItem>
                                <DetailItem label="شماره قرارداد">
                                    {contractNumberLabel}
                                </DetailItem>
                                <DetailItem label="کاربر">
                                    {customerName}
                                </DetailItem>
                                <DetailItem label="عنوان">
                                    {p.title || "—"}
                                </DetailItem>
                                <DetailItem label="مبلغ کل">
                                    {formatRial(p.amount)}
                                    {hasVat && (
                                        <span className="ms-1 text-[0.6rem] text-amber-700 dark:text-amber-300">
                                            (با ارزش افزوده)
                                        </span>
                                    )}
                                </DetailItem>
                                <DetailItem>
                                    ثبت در {formatDateTime(p.created_at)}
                                </DetailItem>
                            </dl>

                            {/* مالیات بر ارزش افزوده */}
                            {hasVat && items.length > 0 && (
                                <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-2 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                    <p className="text-[11px] text-night-700/70 dark:text-cream-50/60">
                                        <span className="font-medium">
                                            مالیات بر ارزش افزوده (۱۰٪):
                                        </span>{" "}
                                        {formatRial(vatAmount)}
                                    </p>
                                </div>
                            )}

                            {/* آیتم‌ها */}
                            {items.length > 0 && (
                                <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                                    <h4 className="mb-2 text-xs font-semibold text-night-800 dark:text-cream-50">
                                        آیتم‌ها
                                        <span className="mx-2 mb-2 px-2.5 py-1 bg-white dark:bg-night-900 rounded-full ">
                                            {items.length.toLocaleString(
                                                "fa-IR",
                                            )}
                                        </span>
                                    </h4>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {items.map((it) => (
                                            <li
                                                key={it.id}
                                                className="rounded-sm bg-white px-3 py-2 text-xs dark:bg-night-900"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="text-night-900 dark:text-cream-50">
                                                        {it.title}
                                                    </span>
                                                    <span className="text-night-700/70 dark:text-cream-50/60">
                                                        {it.quantity?.toLocaleString(
                                                            "fa-IR",
                                                        )}{" "}
                                                        ×{" "}
                                                        {formatRial(
                                                            it.unit_price,
                                                        )}
                                                        {it.discount > 0 && (
                                                            <>
                                                                {" "}
                                                                − تخفیف واحد:{" "}
                                                                {formatRial(
                                                                    it.discount,
                                                                )}
                                                            </>
                                                        )}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </Accordion>
                );
            })}

            {proformas.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaFileInvoiceDollar />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ پیش‌فاکتوری یافت نشد.
                    </p>
                </div>
            )}
        </div>
    );
}
