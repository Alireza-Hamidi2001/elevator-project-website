// app/dashboard/users/[id]/UserFinancialSummary.jsx
import { getUserFinancialSummary } from "@/_lib/services/invoice-service";
import { FaMoneyBillWave, FaHandHoldingUsd, FaWallet } from "react-icons/fa";

function fmt(n) {
    return `${Number(n || 0).toLocaleString("fa-IR")} ریال`;
}

function StatCard({ icon, label, value, tone = "amber" }) {
    const toneClass = {
        amber: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        emerald:
            "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        rose: "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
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

    // const balanceTone = data.balance > 0 ? "rose" : "emerald";
    const balanceTone = "rose";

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
                    label="مبلغ کل پرداختی"
                    value={fmt(data.totalPaid)}
                    tone="emerald"
                />
                <StatCard
                    icon={<FaWallet />}
                    label="مانده حساب"
                    value={fmt(data.balance)}
                    tone={balanceTone}
                />
            </div>
        </section>
    );
}
