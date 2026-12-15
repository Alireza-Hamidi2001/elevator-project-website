// app/dashboard/users/[id]/UserFinancialSummary.jsx
import { getUserFinancialSummary } from "@/_lib/services/invoice-service";
import {
    FaMoneyBillWave,
    FaFileContract,
    FaFileInvoice,
    FaFileInvoiceDollar,
} from "react-icons/fa";

function fmt(n) {
    return `${Number(n || 0).toLocaleString("fa-IR")} ریال`;
}

function StatCard({ icon, label, value, tone = "amber" }) {
    const toneClass = {
        amber: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        emerald:
            "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        blue: "border-blue-600/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
        sky: "border-sky-600/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    }[tone];

    return (
        <div
            className={`flex items-center gap-3 rounded-xl border p-4 ${toneClass}`}
        >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/40 dark:bg-night-900/40">
                {icon}
            </span>
            <div className="min-w-0">
                <p className="text-[11px] opacity-80">{label}</p>
                <p className="mt-0.5 truncate text-base font-bold">{value}</p>
            </div>
        </div>
    );
}

export default async function UserFinancialSummary({ userId }) {
    let data;
    try {
        data = await getUserFinancialSummary(userId);
    } catch (err) {
        console.error("UserFinancialSummary:", err);
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                خطا در دریافت اطلاعات مالی.
            </div>
        );
    }

    return (
        <section className="space-y-4 rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <h2 className="flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaMoneyBillWave />
                خلاصه مالی
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon={<FaMoneyBillWave />}
                    label="کل بدهی"
                    value={fmt(data.totalDebt)}
                    tone="amber"
                />
                <StatCard
                    icon={<FaFileContract />}
                    label="قراردادهای فعال"
                    value={fmt(data.breakdown.contractsDebt)}
                    tone="emerald"
                />
                <StatCard
                    icon={<FaFileInvoiceDollar />}
                    label="پیش‌فاکتورهای تاییدشده"
                    value={fmt(data.breakdown.proformasDebt)}
                    tone="blue"
                />
                <StatCard
                    icon={<FaFileInvoice />}
                    label="فاکتورها (مانده)"
                    value={fmt(data.breakdown.invoicesDebt)}
                    tone="sky"
                />
            </div>

            <details className="rounded-lg border border-cream-300 bg-cream-50 p-3 dark:border-night-700 dark:bg-night-900">
                <summary className="cursor-pointer text-sm font-medium text-night-800 dark:text-cream-50">
                    نمایش فاکتورها و پرداخت‌ها (
                    {data.invoices.length.toLocaleString("fa-IR")} فاکتور)
                </summary>
                <div className="mt-3 space-y-4">
                    <div>
                        <h3 className="mb-2 text-xs font-semibold text-night-700/70 dark:text-cream-50/70">
                            فاکتورها
                        </h3>
                        {data.invoices.length === 0 ? (
                            <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                                فاکتوری ثبت نشده.
                            </p>
                        ) : (
                            <ul className="space-y-1.5">
                                {data.invoices.map((inv) => {
                                    const paid = (inv.payments || []).reduce(
                                        (s, p) => s + Number(p.amount),
                                        0,
                                    );
                                    const rem = Number(inv.grand_total) - paid;
                                    return (
                                        <li
                                            key={inv.id}
                                            className="flex items-center justify-between rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs dark:border-night-700 dark:bg-night-800"
                                        >
                                            <span>
                                                فاکتور {inv.issued_date}
                                            </span>
                                            <span className="text-night-700/70 dark:text-cream-50/60">
                                                {fmt(inv.grand_total)} — مانده:{" "}
                                                {fmt(rem)}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                    <div>
                        <h3 className="mb-2 text-xs font-semibold text-night-700/70 dark:text-cream-50/70">
                            پرداخت‌ها
                        </h3>
                        {data.payments.length === 0 ? (
                            <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                                پرداختی ثبت نشده.
                            </p>
                        ) : (
                            <ul className="space-y-1.5">
                                {data.payments.map((p) => (
                                    <li
                                        key={p.id}
                                        className="flex items-center justify-between rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs dark:border-night-700 dark:bg-night-800"
                                    >
                                        <span dir="ltr">{fmt(p.amount)}</span>
                                        <span className="text-night-700/70 dark:text-cream-50/60">
                                            {new Date(
                                                p.payment_date,
                                            ).toLocaleDateString("fa-IR")}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </details>
        </section>
    );
}
