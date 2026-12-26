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
    },
    emerald: {
        card: "border-emerald-600/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
        icon: "bg-emerald-500/20",
    },
    rose: {
        card: "border-rose-600/25 bg-rose-500/10 text-rose-800 dark:text-rose-300",
        icon: "bg-rose-500/20",
    },
    sky: {
        card: "border-sky-600/25 bg-sky-500/10 text-sky-800 dark:text-sky-300",
        icon: "bg-sky-500/20",
    },
};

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
                    <span className="truncate text-base font-bold leading-6 sm:text-lg">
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

function SettlementRing({ percent, paid, debt, empty }) {
    const value = empty ? 0 : Math.min(100, Math.max(0, percent ?? 0));

    const arc = (v, className) => (
        <circle
            cx="18"
            cy="18"
            r="15.9155"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            className={`transition-all duration-500 motion-reduce:transition-none ${className}`}
            style={{
                strokeDasharray: `${v} 100`,
                opacity: v > 0 ? 1 : 0,
            }}
        />
    );

    return (
        <div
            role="progressbar"
            aria-label="درصد تسویه"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
            className="flex flex-col items-center gap-3"
        >
            <div className="relative h-36 w-36 sm:h-40 sm:w-40 lg:h-44 lg:w-44">
                <svg
                    viewBox="0 0 36 36"
                    className="h-full w-full -rotate-90"
                >
                    <circle
                        cx="18"
                        cy="18"
                        r="15.9155"
                        fill="none"
                        strokeWidth="3"
                        className="stroke-night-700/10 dark:stroke-cream-50/10"
                    />
                    {arc(value, "stroke-emerald-500")}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {empty ? (
                        <span className="text-2xl font-bold text-night-700/50 dark:text-cream-50/50">
                            —
                        </span>
                    ) : (
                        <>
                            <span className="text-3xl font-bold leading-none text-night-900 dark:text-cream-50 sm:text-4xl">
                                {value.toLocaleString("fa-IR")}
                            </span>
                            <span className="mt-0.5 text-xs text-night-700/60 dark:text-cream-50/60">
                                درصد تسویه
                            </span>
                        </>
                    )}
                </div>
            </div>

            {!empty && (
                <div className="flex flex-col items-center gap-1 text-[11px] text-night-700/70 dark:text-cream-50/60">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        پرداخت‌شده:{" "}
                        <span className="font-medium text-night-900 dark:text-cream-50">
                            {fmt(paid)} ریال
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-night-700/20 dark:bg-cream-50/20" />
                        بدهی کل:{" "}
                        <span className="font-medium text-night-900 dark:text-cream-50">
                            {fmt(debt)} ریال
                        </span>
                    </span>
                </div>
            )}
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
    const empty = debt <= 0;
    const percent =
        debt > 0 ? Math.min(100, Math.round((paid / debt) * 100)) : 0;

    return (
        <section className="rounded-md border border-cream-300 bg-white p-4 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50">
                <FaMoneyBillWave
                    aria-hidden="true"
                    className="h-4 w-4 text-night-700/50 dark:text-cream-50/50"
                />
                خلاصه مالی
            </h2>

            {/* layout:
                - موبایل (< sm): همه زیر هم
                - sm+: دو ستون ۵۰٪ — نمودار راست، باکس‌ها چپ (هر دو وسط‌چین عمودی) */}
            <div className="flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-5">
                {/* ستون راست — نمودار (وسط‌چین افقی) */}
                <div className="flex justify-center">
                    <SettlementRing
                        percent={percent}
                        paid={paid}
                        debt={debt}
                        empty={empty}
                    />
                </div>

                {/* ستون چپ — سه باکس زیر هم */}
                <div className="flex flex-col gap-2.5 sm:gap-3">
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
            </div>
        </section>
    );
}
