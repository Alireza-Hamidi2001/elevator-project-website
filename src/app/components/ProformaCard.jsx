// app/components/ProformaCard.jsx
import { FaRegClock, FaFileInvoiceDollar } from "react-icons/fa";
import ProformaActions from "@/app/dashboard/proforma/ProformaActions";
import {
    FaCheckCircle,
    FaRegCircle,
    FaTimesCircle,
    FaBan,
} from "react-icons/fa";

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

const STATUS = {
    pending: {
        label: "در انتظار",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    approved: {
        label: "تاییدشده",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    rejected: {
        label: "ردشده",
        icon: <FaTimesCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
    cancelled: {
        label: "ابطال‌شده",
        icon: <FaBan className="text-xs" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
    },
};

/**
 * کارت پیش‌فاکتور با استایل ReplyModal
 * props:
 *   - proforma: آبجکت پیش‌فاکتور
 *   - contractNumberLabel: مثلاً «قرارداد شماره ۱» (اختیاری)
 *   - viewerRole: نقش بیننده
 *   - isOwner: آیا صاحب پیش‌فاکتوره
 */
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
    };

    const proformaNumberLabel = proforma.proforma_number
        ? `پیش‌فاکتور شماره ${Number(proforma.proforma_number).toLocaleString(
              "fa-IR",
          )}`
        : "پیش‌فاکتور بدون شماره";

    return (
        <div className="rounded-xl border border-amber-800/30 bg-white p-3 shadow-sm dark:border-night-700 dark:bg-night-800">
            {/* هدر */}
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold text-night-900 dark:text-cream-50">
                        <FaFileInvoiceDollar className="h-3.5 w-3.5 text-primary-600 shrink-0" />
                        <span className="truncate">{proformaNumberLabel}</span>
                    </p>
                    {contractNumberLabel && (
                        <p className="mt-0.5 text-[11px] text-night-700/60 dark:text-cream-50/60">
                            از {contractNumberLabel}
                        </p>
                    )}
                </div>
                <span
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium shrink-0 ${st.classes}`}
                >
                    {st.icon} {st.label}
                </span>
            </div>

            {/* بدنه */}
            <div className="mb-3 rounded-lg border border-amber-800/30 bg-amber-800/5 p-3 dark:border-night-700 dark:bg-night-900">
                {proforma.title && (
                    <p className="mb-2 text-sm font-medium text-night-900 dark:text-cream-50">
                        &bull; {proforma.title}
                    </p>
                )}
                <p className="flex items-center gap-2 text-xs text-night-700/70 dark:text-cream-50/60">
                    <span className="rounded-sm border border-amber-800/30 bg-white px-2 py-0.5 text-night-900 dark:border-night-700 dark:bg-night-800 dark:text-cream-50">
                        مبلغ: {formatRial(proforma.amount)}
                    </span>
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-night-700/60 dark:text-cream-50/60">
                    <FaRegClock className="h-2.5 w-2.5" />
                    ثبت در {formatDateTime(proforma.created_at)}
                </p>
            </div>

            {/* دکمه‌های عملیاتی */}
            <ProformaActions
                proformaId={proforma.id}
                currentStatus={proforma.status}
                viewerRole={viewerRole}
                isOwner={isOwner}
            />
        </div>
    );
}
