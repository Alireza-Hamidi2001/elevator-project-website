// app/components/ProformaCard.jsx
import Accordion from "@/app/components/Accordion";
import ProformaMenu from "@/app/dashboard/proforma/ProformaMenu";
import {
    FaBan,
    FaCheckCircle,
    FaFileInvoiceDollar,
    FaRegCalendarAlt,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
} from "react-icons/fa";

function formatRial(value) {
    if (value === null || value === undefined) return "—";
    const num = Number(value);
    if (!Number.isFinite(num)) return "—";
    return `${num.toLocaleString("fa-IR")} ریال`;
}

function formatDay(dateString) {
    if (!dateString) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Tehran",
    }).format(new Date(dateString));
}

function formatTime(dateString) {
    if (!dateString) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tehran",
    }).format(new Date(dateString));
}

function formatProformaNumber(num) {
    if (!num) return null;
    const n = Number(num);
    if (Number.isFinite(n)) return n.toLocaleString("fa-IR");
    return String(num);
}

const STATUS = {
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

export default function ProformaCard({
    proforma,
    contractNumberLabel,
    viewerRole,
    isOwner = false,
    items,
    variant = "list",
}) {
    const st = STATUS[proforma.status] || {
        label: proforma.status,
        icon: null,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500/80 border border-slate-600",
    };

    const isFree = proforma.is_free === true || !proforma.contract_id;

    const numberLabel = formatProformaNumber(proforma.proforma_number);
    const proformaNumberLabel = numberLabel
        ? `${
              isFree ? "پیش‌فاکتور آزاد شماره" : "پیش‌فاکتور شماره"
          } ${numberLabel}`
        : "پیش‌فاکتور بدون شماره";

    const resolvedItems = items ?? proforma.proforma_items ?? [];

    // برچسب شماره قرارداد — فقط برای غیرآزاد
    const resolvedContractLabel = isFree
        ? null
        : contractNumberLabel ??
          (proforma.contracts?.contract_number
              ? `قرارداد شماره ${Number(
                    proforma.contracts.contract_number,
                ).toLocaleString("fa-IR")}`
              : proforma.contract_number
              ? `قرارداد شماره ${Number(
                    proforma.contract_number,
                ).toLocaleString("fa-IR")}`
              : null);

    // مشتری — پرانتزگذاری دور مخلوط ?? و || طبق الزام JS
    const customerName = isFree
        ? proforma.free_customer_name || "—"
        : (proforma.customer_name ??
              `${proforma.profiles?.first_name ?? ""} ${
                  proforma.profiles?.last_name ?? ""
              }`.trim()) ||
          "—";

    const customerPhone = isFree
        ? proforma.free_customer_phone || ""
        : proforma.customer_phone ?? proforma.profiles?.phone ?? "";

    const address = isFree
        ? proforma.free_customer_address || ""
        : proforma.address ?? proforma.contracts?.address ?? "";

    const hasVat = proforma.vat === true;

    const itemsSum = resolvedItems.reduce(
        (s, it) =>
            s +
            Math.max(
                0,
                (Number(it.unit_price || 0) - Number(it.discount || 0)) *
                    Number(it.quantity || 0),
            ),
        0,
    );

    const roundingAmount = Math.max(
        0,
        Number(proforma.rounding_adjustment ?? 0),
    );
    const afterRounding = Math.max(0, itemsSum - roundingAmount);
    const vatAmount = hasVat ? Math.round(afterRounding * 0.1) : 0;

    const menuProforma = {
        id: proforma.id,
        proforma_number: proforma.proforma_number,
        status: proforma.status,
        amount: proforma.amount,
        title: proforma.title,
        created_at: proforma.created_at,
        user_id: proforma.user_id,
        contract_id: proforma.contract_id,
        vat: hasVat,
        rounding_adjustment: roundingAmount,
        is_free: isFree,
        customer_name: customerName,
        customer_phone: customerPhone,
        address,
        free_customer_name: isFree ? proforma.free_customer_name : null,
        free_customer_phone: isFree ? proforma.free_customer_phone : null,
        free_customer_address: isFree ? proforma.free_customer_address : null,
        contract_number: isFree
            ? null
            : proforma.contracts?.contract_number ??
              proforma.contract_number ??
              null,
    };

    const isEmbedded = variant === "embedded";

    return (
        <Accordion
            summary={
                <div className="flex items-center justify-start gap-0 sm:gap-3">
                    <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 start-0 w-0.5 ${st.stripe}`}
                    />

                    <span className="relative ml-2 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 sm:font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                        <FaFileInvoiceDollar />
                    </span>

                    <span className="flex flex-col min-w-0">
                        <span className="flex items-center gap-2 truncate text-[0.6rem] sm:text-base text-night-900 dark:text-cream-50">
                            {proformaNumberLabel}
                            {!isEmbedded && resolvedContractLabel && (
                                <p className="opacity-60 text-xs">
                                    از {resolvedContractLabel}
                                </p>
                            )}
                        </span>
                        <span className="flex items-center gap-1.5 text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                            {isEmbedded ? (
                                <>
                                    <FaFileInvoiceDollar className="shrink-0 h-2.5 w-2.5" />
                                    <span className="truncate">
                                        {isFree
                                            ? "پیش‌فاکتور آزاد"
                                            : resolvedContractLabel || "—"}
                                    </span>
                                </>
                            ) : (
                                <span className="truncate">{customerName}</span>
                            )}
                        </span>
                    </span>

                    <span className="col-span-3 mr-auto flex items-center justify-between gap-2 sm:gap-4 border-t border-cream-300/70 sm:col-span-1 sm:justify-end sm:border-0 sm:pt-0 dark:border-night-700/70">
                        <span
                            className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-sm border px-1 sm:px-2.5 py-1 text-[0.5rem] sm:text-[11px] sm:font-medium ${st.classes}`}
                        >
                            {st.icon} {st.label}
                        </span>

                        <span className="flex flex-col text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                            {isEmbedded ? (
                                <>
                                    <span className="inline-flex items-center gap-1.5">
                                        <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                        {formatDay(proforma.created_at)}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <FaRegClock className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                        {formatTime(proforma.created_at)}
                                    </span>
                                </>
                            ) : (
                                <span className="inline-flex items-center gap-1.5">
                                    <FaRegClock className="shrink-0" />
                                    {formatDay(proforma.created_at)} —{" "}
                                    {formatTime(proforma.created_at)}
                                </span>
                            )}
                        </span>

                        <ProformaMenu
                            proforma={menuProforma}
                            viewerRole={viewerRole}
                            isOwner={isOwner}
                            items={resolvedItems}
                        />
                    </span>
                </div>
            }
        >
            <div>
                {/* اطلاعات پیش‌فاکتور */}
                <dl
                    className={`grid gap-1 bg-amber-800/10 px-3 py-4 sm:gap-2 sm:px-5 dark:bg-night-900/50 ${
                        isEmbedded
                            ? "grid-cols-3 sm:grid-cols-6"
                            : "grid-cols-7"
                    }`}
                >
                    <DetailItem label="شماره پیش فاکتور">
                        {proformaNumberLabel}
                    </DetailItem>
                    {!isFree && resolvedContractLabel && (
                        <DetailItem label="شماره قرارداد">
                            {resolvedContractLabel}
                        </DetailItem>
                    )}
                    {!isEmbedded && (
                        <DetailItem label={isFree ? "مشتری" : "کاربر"}>
                            {customerName}
                        </DetailItem>
                    )}
                    {isFree && customerPhone && (
                        <DetailItem label="تلفن">{customerPhone}</DetailItem>
                    )}
                    <DetailItem label="عنوان">
                        {proforma.title || "—"}
                    </DetailItem>
                    <DetailItem label="جمع آیتم‌ها">
                        {formatRial(itemsSum)}
                    </DetailItem>
                    <DetailItem label="کسر می‌گردد">
                        {formatRial(roundingAmount)}
                    </DetailItem>
                    <DetailItem label="مبلغ کل">
                        {formatRial(proforma.amount)}
                        {hasVat && (
                            <span className="ms-1 text-[0.6rem] text-amber-700 dark:text-amber-300">
                                (با ارزش افزوده)
                            </span>
                        )}
                    </DetailItem>
                </dl>

                {/* مالیات بر ارزش افزوده */}
                {hasVat && resolvedItems.length > 0 && (
                    <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-2 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                        <p className="text-[11px] text-night-700/70 dark:text-cream-50/60">
                            <span className="font-medium">
                                مالیات بر ارزش افزوده (۱۰٪):
                            </span>{" "}
                            {formatRial(vatAmount)}
                            <span className="mx-2 opacity-50">|</span>
                            <span className="font-medium">
                                مبلغ پس از کسر:
                            </span>{" "}
                            {formatRial(afterRounding)}
                        </p>
                    </div>
                )}

                {/* آیتم‌ها */}
                {resolvedItems.length > 0 && (
                    <div className="border-t border-cream-300 bg-amber-800/5 px-3 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                        <h4 className="mb-2 text-xs font-semibold text-night-800 dark:text-cream-50">
                            آیتم‌ها
                            <span className="mx-2 mb-2 px-2.5 py-1 bg-white dark:bg-night-900 rounded-full ">
                                {resolvedItems.length.toLocaleString("fa-IR")}
                            </span>
                        </h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {resolvedItems.map((it) => (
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
                                            × {formatRial(it.unit_price)}
                                            {it.discount > 0 && (
                                                <>
                                                    {" "}
                                                    − تخفیف واحد:{" "}
                                                    {formatRial(it.discount)}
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
}
