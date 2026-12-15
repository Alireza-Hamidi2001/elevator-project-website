// app/dashboard/users/[id]/UserContracts.jsx
import { getContractsByUser } from "@/_lib/services/contract-service";
import { getProformasByContract } from "@/_lib/services/proforma-service";
import ContractActions from "../../contracts/ContractActions";
import ProformaActions from "../../proforma/ProformaActions";
import {
    FaCheckCircle,
    FaFileContract,
    FaRegCircle,
    FaRegClock,
    FaTimesCircle,
    FaFileInvoiceDollar,
} from "react-icons/fa";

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

const C_STATUS = {
    draft: {
        label: "پیش‌نویس",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    active: {
        label: "فعال",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    expired: {
        label: "منقضی",
        icon: <FaRegClock className="text-xs" />,
        classes:
            "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300",
    },
    cancelled: {
        label: "لغوشده",
        icon: <FaTimesCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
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

    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaFileContract />
                قراردادها ({contracts.length.toLocaleString("fa-IR")})
            </h2>

            {contracts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-cream-300 bg-cream-50 px-4 py-6 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-900 dark:text-cream-50/60">
                    قراردادی برای این کاربر ثبت نشده.
                </p>
            ) : (
                <ul className="space-y-3">
                    {contracts.map((c) => {
                        const st = C_STATUS[c.status] || {
                            label: c.status,
                            icon: null,
                            classes:
                                "border-slate-500/40 bg-slate-500/10 text-slate-700",
                        };
                        const proformas = proformasByContract[c.id] || [];
                        const contractNumberLabel = c.contract_number
                            ? `قرارداد شماره ${Number(
                                  c.contract_number,
                              ).toLocaleString("fa-IR")}`
                            : "قرارداد بدون شماره";

                        return (
                            <li
                                key={c.id}
                                className="rounded-xl border border-cream-300 bg-cream-50 p-4 dark:border-night-700 dark:bg-night-900"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-night-900 dark:text-cream-50">
                                            {contractNumberLabel}
                                        </h3>
                                        <p className="mt-0.5 text-xs text-night-700/60 dark:text-cream-50/60">
                                            از {formatDay(c.start_date)} تا{" "}
                                            {formatDay(c.end_date)} — کل:{" "}
                                            {fmt(c.total_amount)}
                                        </p>
                                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-night-700/60 dark:text-cream-50/60">
                                            <FaRegClock className="h-2.5 w-2.5" />
                                            ثبت در{" "}
                                            {formatDateTime(c.created_at)}
                                        </p>
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium shrink-0 ${st.classes}`}
                                    >
                                        {st.icon} {st.label}
                                    </span>
                                </div>

                                <div className="mt-3">
                                    <ContractActions
                                        contractId={c.id}
                                        currentStatus={c.status}
                                        viewerRole={viewerRole}
                                    />
                                </div>

                                {proformas.length > 0 && (
                                    <div className="mt-4 border-t border-cream-300 pt-3 dark:border-night-700">
                                        <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-night-700/70 dark:text-cream-50/70">
                                            <FaFileInvoiceDollar className="h-3 w-3" />
                                            پیش‌فاکتورها (
                                            {proformas.length.toLocaleString(
                                                "fa-IR",
                                            )}
                                            )
                                        </h4>
                                        <ul className="space-y-2">
                                            {proformas.map((p) => {
                                                const ps = P_STATUS[
                                                    p.status
                                                ] || {
                                                    label: p.status,
                                                    classes:
                                                        "border-slate-500/40 bg-slate-500/10 text-slate-700",
                                                };
                                                const proformaNumberLabel =
                                                    p.proforma_number
                                                        ? `پیش‌فاکتور شماره ${Number(
                                                              p.proforma_number,
                                                          ).toLocaleString(
                                                              "fa-IR",
                                                          )}`
                                                        : "پیش‌فاکتور بدون شماره";
                                                return (
                                                    <li
                                                        key={p.id}
                                                        className="rounded-lg border border-cream-300 bg-white px-3 py-2 dark:border-night-700 dark:bg-night-800"
                                                    >
                                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-medium text-night-900 dark:text-cream-50">
                                                                    {
                                                                        proformaNumberLabel
                                                                    }
                                                                </p>
                                                                {p.title && (
                                                                    <p className="mt-0.5 text-[11px] text-night-700/60 dark:text-cream-50/60">
                                                                        {
                                                                            p.title
                                                                        }
                                                                    </p>
                                                                )}
                                                                <p className="mt-1 text-xs text-night-700/70 dark:text-cream-50/70">
                                                                    {fmt(
                                                                        p.amount,
                                                                    )}
                                                                </p>
                                                                <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-night-700/60 dark:text-cream-50/60">
                                                                    <FaRegClock className="h-2.5 w-2.5" />
                                                                    ثبت در{" "}
                                                                    {formatDateTime(
                                                                        p.created_at,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <span
                                                                className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-medium shrink-0 ${ps.classes}`}
                                                            >
                                                                {ps.label}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2">
                                                            <ProformaActions
                                                                proformaId={
                                                                    p.id
                                                                }
                                                                currentStatus={
                                                                    p.status
                                                                }
                                                                viewerRole={
                                                                    viewerRole
                                                                }
                                                                isOwner={false}
                                                            />
                                                        </div>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
