// app/dashboard/users/[id]/UserFinancialSummary.jsx
import { getUserReceiptSummary } from "@/_lib/services/receipt-service";
import { getBalanceState } from "@/_lib/receipt";
import { FaMoneyBillWave, FaHandHoldingUsd, FaWallet } from "react-icons/fa";

function fmt(n) {
    return Number(n || 0).toLocaleString("fa-IR");
}

const TONES = {
    amber: {
        card: "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:text-amber-300",
        icon: "bg-amber-500/20",
        bar: "bg-amber-500",
    },
    emerald: {
        card: "border-emerald-600/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
        icon: "bg-emerald-500/20",
        bar: "bg-emerald-500",
    },
    rose: {
        card: "border-rose-600/25 bg-rose-500/10 text-rose-800 dark:text-rose-300",
        icon: "bg-rose-500/20",
        bar: "bg-rose-500",
    },
    sky: {
        card: "border-sky-600/25 bg-sky-500/10 text-sky-800 dark:text-sky-300",
        icon: "bg-sky-500/20",
        bar: "bg-sky-500",
    },
};

// وضعیت مانده → رنگ کارت
const BALANCE_TONE = { debtor: "rose", settled: "emerald", creditor: "sky" };

function StatCard({ icon, label, value, tone = "amber", badge = null }) {
    const t = TONES[tone] ?? TONES.amber;
    return (
        <div
            className={`flex items-center gap-3 rounded-md border p-3.5 sm:p-4 ${t.card}`}
        >
            <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${t.icon}`}
            >
                {icon}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] opacity-80">{label}</p>
                <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                    <span className="truncate text-lg font-bold leading-6">
                        {value}
                    </span>
                    <span className="text-[11px] font-normal opacity-70">
                        ریال
                    </span>
                    {badge && (
                        <span className="rounded-md bg-white/60 px-1.5 py-0.5 text-[10px] font-medium dark:bg-night-900/50">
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
            <div
                role="alert"
                className="rounded-md border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300"
            >
                خطا در دریافت اطلاعات مالی.
            </div>
        );
    }

    const balanceState = getBalanceState(data.balance);
    const debt = Number(data.totalDebt || 0);
    const paid = Number(data.totalPaid || 0);
    const percent =
        debt > 0 ? Math.min(100, Math.round((paid / debt) * 100)) : null;

    return (
        <section className="rounded-md border border-cream-300 bg-white p-4 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaMoneyBillWave
                    aria-hidden="true"
                    className="h-4 w-4 text-night-700/50 dark:text-cream-50/50"
                />
                خلاصه مالی
            </h2>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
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

            {percent !== null && (
                <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-night-700/70 dark:text-cream-50/60">
                        <span>درصد تسویه</span>
                        <span className="font-medium text-night-900 dark:text-cream-50">
                            {percent.toLocaleString("fa-IR")}٪
                        </span>
                    </div>
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        aria-label="درصد تسویه"
                        className="h-2 overflow-hidden rounded-full bg-night-700/10 dark:bg-cream-50/10"
                    >
                        <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                </div>
            )}
        </section>
    );
}
