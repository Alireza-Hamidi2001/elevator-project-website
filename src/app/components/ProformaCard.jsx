// app/components/ProformaCard.jsx
import Accordion from "@/app/components/Accordion";
import ProformaActions from "@/app/dashboard/proforma/ProformaActions";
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
    return `${Number(value).toLocaleString("fa-IR")} ریال`;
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
    }).format(new Date(dateString));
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
        <div className="flex flex-col gap-1 rounded-lg border border-cream-300 bg-cream-50 px-2 py-2.5 dark:border-night-700 dark:bg-night-800">
            <dt className="text-[0.5rem] sm:text-xs text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="text-[0.5rem] sm:text-sm sm:font-medium text-night-900 dark:text-cream-50">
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
}) {
    const st = STATUS[proforma.status] || {
        label: proforma.status,
        icon: null,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
        stripe: "bg-slate-500/80 border border-slate-600",
    };

    const proformaNumberLabel = proforma.proforma_number
        ? `پیش‌فاکتور شماره ${Number(proforma.proforma_number).toLocaleString(
              "fa-IR",
          )}`
        : "پیش‌فاکتور بدون شماره";

    return (
        <Accordion
            summary={
                <div className="flex items-center justify-start gap-0 sm:gap-3 ">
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
                        </span>
                        <span className="flex items-center gap-1.5 text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                            <FaFileInvoiceDollar className="shrink-0 h-2.5 w-2.5" />
                            <span className="truncate">
                                {contractNumberLabel || "بدون قرارداد"}
                            </span>
                        </span>
                    </span>

                    <span className="col-span-3 mr-auto flex items-center justify-between gap-2 sm:gap-4 border-t border-cream-300/70 sm:col-span-1 sm:justify-end sm:border-0 sm:pt-0 dark:border-night-700/70">
                        <span
                            className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-sm border px-1 sm:px-2.5 py-1 text-[0.5rem] sm:text-[11px] sm:font-medium ${st.classes}`}
                        >
                            {st.icon} {st.label}
                        </span>

                        <span className="flex flex-col text-[0.5rem] sm:text-xs text-night-700/70 dark:text-cream-50/60">
                            <span className="inline-flex items-center gap-1.5">
                                <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                {formatDay(proforma.created_at)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <FaRegClock className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                {formatTime(proforma.created_at)}
                            </span>
                        </span>
                    </span>
                </div>
            }
        >
            <div>
                {/* اطلاعات پیش‌فاکتور */}
                <dl className="grid grid-cols-3 gap-1 sm:gap-2 bg-amber-800/10 px-3 py-4 sm:grid-cols-6 sm:px-5 dark:bg-night-900/50">
                    <DetailItem label="شماره پیش‌فاکتور">
                        {proformaNumberLabel}
                    </DetailItem>
                    <DetailItem label="مربوط به قرارداد">
                        {contractNumberLabel || "—"}
                    </DetailItem>
                    <DetailItem label="وضعیت">{st.label}</DetailItem>
                    <DetailItem label="عنوان">
                        {proforma.title || "—"}
                    </DetailItem>
                    <DetailItem label="مبلغ">
                        {formatRial(proforma.amount)}
                    </DetailItem>
                    <DetailItem label="تاریخ ثبت">
                        {formatDay(proforma.created_at)} —{" "}
                        {formatTime(proforma.created_at)}
                    </DetailItem>
                </dl>

                {/* دکمه‌های عملیاتی */}
                <div className="border-t border-cream-300 bg-amber-800/5 px-4 py-3 sm:px-5 dark:border-night-700 dark:bg-night-900/60">
                    <ProformaActions
                        proformaId={proforma.id}
                        currentStatus={proforma.status}
                        viewerRole={viewerRole}
                        isOwner={isOwner}
                    />
                </div>
            </div>
        </Accordion>
    );
}
