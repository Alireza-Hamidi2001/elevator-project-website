// app/dashboard/users/[id]/UserProformas.jsx
import { getProformas } from "@/_lib/services/proforma-service";
import ProformaActions from "../../proforma/ProformaActions";
import { FaFileInvoiceDollar, FaRegClock } from "react-icons/fa";

function fmt(n) {
    if (n === null || n === undefined) return "—";
    return `${Number(n).toLocaleString("fa-IR")} ریال`;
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

export default async function UserProformas({ userId, viewerRole }) {
    let proformas;
    try {
        const res = await getProformas({ page: 1, limit: 100, userId });
        proformas = res.proformas;
    } catch {
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                خطا در دریافت پیش‌فاکتورها.
            </div>
        );
    }

    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaFileInvoiceDollar />
                همه پیش‌فاکتورها ({proformas.length.toLocaleString("fa-IR")})
            </h2>

            {proformas.length === 0 ? (
                <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-4 py-6 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-900 dark:text-cream-50/60">
                    پیش‌فاکتوری برای این کاربر ثبت نشده.
                </p>
            ) : (
                <ul className="space-y-2">
                    {proformas.map((p) => {
                        const ps = P_STATUS[p.status] || {
                            label: p.status,
                            classes:
                                "border-slate-500/40 bg-slate-500/10 text-slate-700",
                        };
                        const contractNumberLabel = p.contracts?.contract_number
                            ? `قرارداد شماره ${Number(
                                  p.contracts.contract_number,
                              ).toLocaleString("fa-IR")}`
                            : "قرارداد بدون شماره";
                        const proformaNumberLabel = p.proforma_number
                            ? `پیش‌فاکتور شماره ${Number(
                                  p.proforma_number,
                              ).toLocaleString("fa-IR")}`
                            : "پیش‌فاکتور بدون شماره";

                        return (
                            <li
                                key={p.id}
                                className="rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 dark:border-night-700 dark:bg-night-900"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-night-900 dark:text-cream-50">
                                            {proformaNumberLabel}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-night-700/60 dark:text-cream-50/60">
                                            از {contractNumberLabel}
                                            {p.title ? ` — ${p.title}` : ""}
                                        </p>
                                        <p className="mt-1 text-xs text-night-700/70 dark:text-cream-50/70">
                                            {fmt(p.amount)}
                                        </p>
                                        <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-night-700/60 dark:text-cream-50/60">
                                            <FaRegClock className="h-2.5 w-2.5" />
                                            ثبت در{" "}
                                            {formatDateTime(p.created_at)}
                                        </p>
                                    </div>
                                    <span
                                        className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium shrink-0 ${ps.classes}`}
                                    >
                                        {ps.label}
                                    </span>
                                </div>
                                <div className="mt-2">
                                    <ProformaActions
                                        proformaId={p.id}
                                        currentStatus={p.status}
                                        viewerRole={viewerRole}
                                        isOwner={false}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
