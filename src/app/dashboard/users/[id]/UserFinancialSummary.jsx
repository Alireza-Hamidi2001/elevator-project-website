// app/dashboard/users/[id]/UserFinancialSummary.jsx
import { getUserReceiptSummary } from "@/_lib/services/receipt-service";
import { getBalanceState } from "@/_lib/receipt";
import { FaMoneyBillWave, FaHandHoldingUsd, FaWallet } from "react-icons/fa";

function fmt(n) {
    return `${Number(n || 0).toLocaleString("fa-IR")} ریال`;
}

const TONES = {
    amber: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    emerald:
        "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    rose: "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    sky: "border-sky-600/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
};

// وضعیت مانده → رنگ کارت
const BALANCE_TONE = { debtor: "rose", settled: "emerald", creditor: "sky" };

function StatCard({ icon, label, value, tone = "amber", badge = null }) {
    return (
        <div
            className={`flex items-center gap-3 rounded-xl border p-4 ${TONES[tone]}`}
        >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/40 dark:bg-night-900/40">
                {icon}
            </span>
            <div className="min-w-0">
                <p className="text-[11px] opacity-80">{label}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-base font-bold">
                    <span className="truncate">{value}</span>
                    {badge && (
                        <span className="rounded-sm border border-current/30 px-1.5 py-0.5 text-[10px] font-medium">
                            {badge}
                        </span>
                    )}
                </p>
            </div>
        </div>
    );
}

export default async function UserFinancialSummary({ userId }) {
    let data;
    try {
        data = await getUserReceiptSummary(userId);
    } catch (err) {
        console.error("UserFinancialSummary:", err);
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                خطا در دریافت اطلاعات مالی.
            </div>
        );
    }

    const balanceState = getBalanceState(data.balance);

    return (
        <section className="space-y-4 rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <h2 className="flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaMoneyBillWave />
                خلاصه مالی
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard
                    icon={<FaMoneyBillWave />}
                    label="مبلغ کل بدهی"
                    value={fmt(data.totalDebt)}
                    tone="amber"
                />
                <StatCard
                    icon={<FaHandHoldingUsd />}
                    label="مبلغ کل پرداختی (وصولی‌ها)"
                    value={fmt(data.totalPaid)}
                    tone="emerald"
                />
                <StatCard
                    icon={<FaWallet />}
                    label="مانده حساب"
                    value={fmt(data.balance)}
                    tone={BALANCE_TONE[balanceState?.key] ?? "rose"}
                    badge={balanceState?.label}
                />
            </div>
        </section>
    );
}
