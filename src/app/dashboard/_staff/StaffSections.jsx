// app/dashboard/_staff/StaffSections.jsx
import Link from "next/link";
import { Suspense } from "react";
import {
    FaBell,
    FaChartBar,
    FaCheckCircle,
    FaCreditCard,
    FaFileContract,
    FaFileInvoiceDollar,
    FaHandHoldingUsd,
    FaUsers,
    FaWallet,
} from "react-icons/fa";
import PersianNumber from "@/app/components/PersianNumber";
import { CONTRACT_WARNING_DAYS } from "@/_lib/contract";
import {
    getStaffFinance,
    getStaffOverview,
} from "@/_lib/services/dashboard-service";
import {
    Avatar,
    Bone,
    CURRENCY,
    Card,
    DonutSkeleton,
    EmptyState,
    ListSkeleton,
    LoadError,
    METHOD_LABELS,
    MUTED,
    MiniStat,
    ROUTES,
    ROW,
    ROW_NEUTRAL,
    SeeAll,
    SkelCard,
    STRONG,
    StatTile,
    TONES,
    fullName,
    nf,
    nfCompact,
    nfYear,
} from "../_ui/primitives";
import { DonutChart, Legend, MonthlyBars, StackedBar } from "../_ui/charts";
import { almarai, estedad, parastoo } from "@/app/_fonts/fonts";
import Test from "./test";

/* ═════════════ ۴ کاشی آمار بالای صفحه ═════════════ */
export async function Kpi({ kind }) {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;
    const { users, contracts, proformas, receivables } = ov;

    switch (kind) {
        case "customers":
            return (
                <StatTile
                    icon={FaUsers}
                    tone="info"
                    label="مشتریان"
                    value={users.total}
                    href={ROUTES.users}
                    sub={`${nf.format(users.active)} فعال، ${nf.format(
                        users.new30,
                    )} عضو جدید در ۳۰ روز اخیر`}
                />
            );
        case "contracts":
            return (
                <StatTile
                    icon={FaFileContract}
                    tone={contracts.overdue > 0 ? "danger" : "ok"}
                    label="قراردادهای فعال"
                    value={contracts.ok + contracts.warning + contracts.overdue}
                    href={ROUTES.contracts}
                    sub={`${nf.format(
                        contracts.warning,
                    )} رو به پایان، ${nf.format(contracts.overdue)} منقضی`}
                />
            );
        case "proformas":
            return (
                <StatTile
                    icon={FaFileInvoiceDollar}
                    tone="warning"
                    label="پیش‌فاکتور در انتظار"
                    value={proformas.pending}
                    href={ROUTES.proformas}
                    sub={`${nfCompact.format(
                        proformas.pendingAmount,
                    )} ${CURRENCY}`}
                />
            );
        default:
            return (
                <StatTile
                    icon={FaHandHoldingUsd}
                    tone={receivables.balance > 0 ? "warning" : "ok"}
                    kind="money"
                    unit={CURRENCY}
                    label="مانده مطالبات"
                    value={receivables.balance}
                    href={ROUTES.receipts}
                    sub={`وصول‌شده تاکنون: ${nfCompact.format(
                        receivables.paid,
                    )} ${CURRENCY}`}
                />
            );
    }
}

/* ═════════════ وضعیت قراردادها (دونات) ═════════════ */
const BUCKETS = [
    { key: "ok", label: "فعال و عادی", color: TONES.ok.hex },
    { key: "warning", label: "رو به پایان", color: TONES.warning.hex },
    { key: "overdue", label: "منقضی و بدون تمدید", color: TONES.danger.hex },
    { key: "draft", label: "در انتظار تأیید", color: TONES.info.hex },
    { key: "closed", label: "پایان‌یافته یا لغوشده", color: TONES.muted.hex },
];

export async function ContractsStatusCard() {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;

    const items = BUCKETS.map((b) => ({ ...b, value: ov.contracts[b.key] }));
    const total = items.reduce((s, x) => s + x.value, 0);

    return (
        <Card
            title="وضعیت قراردادها"
            hint={`«رو به پایان» یعنی ${nf.format(
                CONTRACT_WARNING_DAYS,
            )} روز یا کمتر`}
            icon={FaFileContract}
            action={<SeeAll href={ROUTES.contracts} />}
        >
            {total === 0 ? (
                <EmptyState icon={FaFileContract}>
                    هنوز قراردادی ثبت نشده است.
                </EmptyState>
            ) : (
                <>
                    <DonutChart
                        segments={items}
                        centerValue={total}
                        centerLabel="قرارداد"
                    />
                    <Legend
                        items={items}
                        className="mt-5"
                    />
                </>
            )}
        </Card>
    );
}
export const ContractsStatusSkeleton = () => <DonutSkeleton legend={5} />;

/* ═════════════ قراردادهای نیازمند توجه ═════════════ */
function AttentionItem({ a, i }) {
    const overdue = a.bucket === "overdue";
    const t = overdue ? TONES.danger : TONES.warning;
    const days = Number(a.days_left);
    const name = fullName(a);
    const pct = Math.max(
        6,
        Math.min(100, (days / CONTRACT_WARNING_DAYS) * 100),
    );

    return (
        <>
            <li>
                <Link
                    href={ROUTES.user(a.user_id)}
                    className={`${ROW} ${t.border} ${t.soft} transition-colors hover:bg-amber-800/10 focus-visible:outline-2 focus-visible:outline-amber-600`}
                >
                    <Avatar
                        src={a.avatar_url}
                        name={name}
                        tone={overdue ? "danger" : "warning"}
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            <p
                                className={`truncate text-sm font-medium ${STRONG}`}
                            >
                                {name}
                            </p>
                            <span
                                className={`shrink-0 text-[11px] font-medium ${t.text}`}
                            >
                                {overdue
                                    ? `${nf.format(
                                          Math.abs(days),
                                      )} روز از پایان گذشته`
                                    : days === 0
                                    ? "امروز پایان می‌یابد"
                                    : `${nf.format(days)} روز مانده`}
                            </span>
                        </div>
                        {overdue ? (
                            <p
                                className={`mt-1.5 truncate text-[11px] ${MUTED}`}
                            >
                                قرارداد{" "}
                                {a.contract_number ? (
                                    <PersianNumber value={a.contract_number} />
                                ) : null}{" "}
                                نیاز به تمدید یا بستن دارد
                            </p>
                        ) : (
                            <div
                                role="progressbar"
                                aria-label={`زمان باقی‌مانده قرارداد ${name}`}
                                aria-valuemin={0}
                                aria-valuemax={CONTRACT_WARNING_DAYS}
                                aria-valuenow={days}
                                className="mt-2.5 h-1.5 rounded-full bg-night-700/10 dark:bg-cream-50/10"
                            >
                                <div
                                    className={`dash-grow-x h-full rounded-full ${t.bar}`}
                                    style={{ width: `${pct}%`, "--i": i }}
                                />
                            </div>
                        )}
                    </div>
                </Link>
            </li>
        </>
    );
}

export async function AttentionCard() {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;
    const { attention, attentionTotal } = ov;

    return (
        <Card
            title="قراردادهای نیازمند توجه"
            hint={`${nf.format(
                CONTRACT_WARNING_DAYS,
            )} روز یا کمتر به پایان مانده، یا تاریخ پایانشان گذشته`}
            icon={FaBell}
            action={<SeeAll href={ROUTES.contracts} />}
        >
            {attentionTotal === 0 ? (
                <EmptyState icon={FaCheckCircle}>
                    قراردادی در {nf.format(CONTRACT_WARNING_DAYS)} روز آینده به
                    پایان نمی‌رسد و قرارداد منقضی‌ای هم وجود ندارد.
                </EmptyState>
            ) : (
                <>
                    <ul className="grid gap-2 sm:grid-cols-2 max-h-80 overflow-auto">
                        {attention.map((a, i) => (
                            <AttentionItem
                                key={a.id}
                                a={a}
                                i={i}
                            />
                        ))}
                    </ul>
                    {attentionTotal > attention.length && (
                        <p className={`mt-3 text-center text-xs ${MUTED}`}>
                            {nf.format(attentionTotal - attention.length)}{" "}
                            قرارداد دیگر هم نیاز به توجه دارد.
                        </p>
                    )}
                </>
            )}
        </Card>
    );
}
export const AttentionSkeleton = () => (
    <ListSkeleton
        rows={6}
        cols={2}
    />
);

/* ═════════════ گزارش مالی سالانه ═════════════ */
const FIN_SERIES = [
    { key: "proformas", label: "پیش‌فاکتور تأییدشده", color: TONES.info.hex },
    { key: "receipts", label: "وصولی", color: TONES.ok.hex },
];

function YearPills({ years, selected }) {
    return (
        <nav
            aria-label="انتخاب سال"
            className="flex shrink-0 gap-1 rounded-full bg-night-700/5 p-1 dark:bg-cream-50/5"
        >
            {years.map((y) => (
                <Link
                    key={y}
                    href={`?year=${y}`}
                    replace
                    scroll={false}
                    aria-current={y === selected ? "page" : undefined}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-600 ${
                        y === selected
                            ? "bg-amber-800 text-white dark:bg-amber-400 dark:text-night-900"
                            : `${MUTED} hover:bg-white/70 dark:hover:bg-night-900/60`
                    }`}
                >
                    {nfYear.format(y)}
                </Link>
            ))}
        </nav>
    );
}

async function FinanceBody({ year }) {
    const f = await getStaffFinance(year);
    if (!f) return <EmptyState>بارگذاری گزارش مالی ممکن نشد.</EmptyState>;

    const empty = f.totals.receipts === 0 && f.totals.proformas === 0;
    const best = f.months.reduce(
        (a, m) => (m.receipts > a.receipts ? m : a),
        f.months[0],
    );

    return (
        <>
            <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <MiniStat
                    label="مجموع وصولی سال"
                    value={nf.format(f.totals.receipts)}
                    unit={CURRENCY}
                    tone="ok"
                />
                <MiniStat
                    label="پیش‌فاکتورهای تأییدشده"
                    value={nf.format(f.totals.proformas)}
                    unit={CURRENCY}
                    tone="info"
                />
                <MiniStat
                    label="بیشترین وصولی در ماه"
                    value={best.receipts > 0 ? best.label : "—"}
                />
            </div>
            {empty ? (
                <EmptyState icon={FaChartBar}>
                    در این سال هنوز وصولی یا پیش‌فاکتور تأییدشده‌ای ثبت نشده
                    است.
                </EmptyState>
            ) : (
                <MonthlyBars
                    months={f.months}
                    series={FIN_SERIES}
                />
            )}
        </>
    );
}

function FinanceBodySkeleton() {
    return (
        <div aria-hidden="true">
            <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Bone className="h-[4.25rem]" />
                <Bone className="h-[4.25rem]" />
                <Bone className="h-[4.25rem]" />
            </div>
            <Bone className="h-[21rem] rounded-xl" />
        </div>
    );
}

/** پوسته‌ی کارت همیشه فوری است؛ فقط بدنه (وابسته به سال) Suspense دارد */
export function FinanceCard({ year, years }) {
    return (
        <Card
            title={`گزارش مالی ${nfYear.format(year)}`}
            hint="مبالغ به ریال و بر اساس ماه شمسی"
            icon={FaChartBar}
            action={
                <YearPills
                    years={years}
                    selected={year}
                />
            }
        >
            <Suspense
                key={year}
                fallback={<FinanceBodySkeleton />}
            >
                <FinanceBody year={year} />
            </Suspense>
        </Card>
    );
}

/* ═════════════ پیش‌فاکتورها ═════════════ */
export async function ProformasCard() {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;
    const { proformas: p, pendingProformas } = ov;

    const items = [
        {
            key: "pending",
            label: "در انتظار",
            value: p.pending,
            color: TONES.warning.hex,
        },
        {
            key: "approved",
            label: "تأییدشده",
            value: p.approved,
            color: TONES.ok.hex,
        },
        {
            key: "rejected",
            label: "ردشده",
            value: p.rejected,
            color: TONES.danger.hex,
        },
        {
            key: "cancelled",
            label: "لغوشده",
            value: p.cancelled,
            color: TONES.muted.hex,
        },
    ];

    return (
        <Card
            title="پیش‌فاکتورها"
            hint="وضعیت همه‌ی پیش‌فاکتورهای صادرشده"
            icon={FaFileInvoiceDollar}
            action={<SeeAll href={ROUTES.proformas} />}
        >
            <StackedBar items={items} />
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {items.map((it) => (
                    <li
                        key={it.key}
                        className={`flex items-center gap-2 ${MUTED}`}
                    >
                        <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ background: it.color }}
                        />
                        <span className="truncate">{it.label}</span>
                        <span className={`ms-auto font-semibold ${STRONG}`}>
                            {nf.format(it.value)}
                        </span>
                    </li>
                ))}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2">
                <MiniStat
                    label="مبلغ در انتظار"
                    value={nfCompact.format(p.pendingAmount)}
                    unit={CURRENCY}
                    tone="warning"
                />
                <MiniStat
                    label="مبلغ تأییدشده"
                    value={nfCompact.format(p.approvedAmount)}
                    unit={CURRENCY}
                    tone="ok"
                />
            </div>

            <h4
                className={`${estedad.className} mb-2 mt-5 flex items-center gap-3 text-xs font-bold ${STRONG} before:h-px before:flex-1 before:bg-night-900/55 dark:before:bg-cream-50/55 after:h-px after:flex-1 after:bg-night-900/55 dark:after:bg-cream-50/55`}
            >
                تازه‌ترین پیش‌فاکتورهای در انتظار
            </h4>

            {pendingProformas.length === 0 ? (
                <p
                    className={`rounded-xl border border-dashed border-amber-800/25 py-5 text-center text-xs dark:border-night-700 ${MUTED}`}
                >
                    پیش‌فاکتور در انتظاری وجود ندارد.
                </p>
            ) : (
                <ul className="space-y-2 max-h-80 overflow-auto">
                    {pendingProformas.map((pf) => (
                        <>
                            <li key={pf.id}>
                                <Link
                                    href={ROUTES.proformas}
                                    className={`${ROW} ${ROW_NEUTRAL} transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-amber-600 dark:hover:bg-night-900`}
                                >
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${TONES.warning.soft} ${TONES.warning.border} ${TONES.warning.text}`}
                                    >
                                        <FaFileInvoiceDollar
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p
                                            className={`truncate text-xs font-medium ${STRONG}`}
                                        >
                                            {pf.title || "پیش‌فاکتور"}
                                        </p>
                                        <p
                                            className={`mt-0.5 truncate text-[0.6rem] ${MUTED}`}
                                        >
                                            {fullName(pf)}
                                            {pf.proforma_number ? (
                                                <>
                                                    ، شماره{" "}
                                                    <PersianNumber
                                                        value={
                                                            pf.proforma_number
                                                        }
                                                    />
                                                </>
                                            ) : null}
                                        </p>
                                    </div>
                                    <span
                                        className={`shrink-0 text-[0.6rem] text-center ${STRONG}`}
                                    >
                                        {nfCompact.format(pf.amount)}
                                        <br />
                                        (ريال)
                                    </span>
                                </Link>
                            </li>
                        </>
                    ))}
                </ul>
            )}
        </Card>
    );
}
export function ProformasSkeleton() {
    return (
        <SkelCard>
            <Bone className="h-3 w-full rounded-full" />
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                {Array.from({ length: 4 }, (_, i) => (
                    <Bone
                        key={i}
                        className="h-4"
                    />
                ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
                <Bone className="h-[4.25rem]" />
                <Bone className="h-[4.25rem]" />
            </div>
            <Bone className="mb-2 mt-5 h-4 w-44" />
            <div className="space-y-2">
                <Bone className="h-16 rounded-xl" />
                <Bone className="h-16 rounded-xl" />
                <Bone className="h-16 rounded-xl" />
            </div>
        </SkelCard>
    );
}

/* ═════════════ کاربران ═════════════ */
export async function UsersCard() {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;
    const { total, active, new30 } = ov.users;

    const segments = [
        {
            key: "active",
            label: "مشتریان فعال",
            value: active,
            color: TONES.ok.hex,
        },
        {
            key: "inactive",
            label: "مشتریان غیرفعال",
            value: Math.max(0, total - active),
            color: TONES.muted.hex,
        },
    ];

    return (
        <Card
            title="مشتریان"
            hint="مشتریان ثبت شده در سیستم."
            icon={FaUsers}
            action={<SeeAll href={ROUTES.users} />}
        >
            {total === 0 ? (
                <EmptyState icon={FaUsers}>
                    هنوز مشتری‌ای ثبت نشده است.
                </EmptyState>
            ) : (
                <>
                    <DonutChart
                        segments={segments}
                        centerValue={total}
                        centerLabel="مشتری"
                    />
                    <Legend
                        className="mt-5"
                        items={[
                            ...segments,
                            {
                                key: "new",
                                label: "عضو جدید در ۳۰ روز اخیر",
                                value: new30,
                                color: TONES.info.hex,
                            },
                        ]}
                    />
                </>
            )}
        </Card>
    );
}
export const UsersSkeleton = () => <DonutSkeleton legend={3} />;

/* ═════════════ روش‌های پرداخت (وابسته به سال انتخاب‌شده) ═════════════ */
const METHOD_COLORS = [
    TONES.ok.hex,
    TONES.info.hex,
    TONES.warning.hex,
    "#8b5cf6",
    "#ec4899",
    TONES.muted.hex,
];

async function MethodsBody({ year }) {
    const f = await getStaffFinance(year);
    if (!f) return <EmptyState>بارگذاری ممکن نشد.</EmptyState>;
    if (f.methods.length === 0)
        return (
            <EmptyState icon={FaCreditCard}>
                در این سال وصولی‌ای ثبت نشده است.
            </EmptyState>
        );

    const items = f.methods.map((m, i) => ({
        key: m.method,
        label: METHOD_LABELS[m.method] ?? m.method,
        value: m.amount,
        color: METHOD_COLORS[i % METHOD_COLORS.length],
    }));

    return (
        <>
            <DonutChart
                segments={items}
                centerValue={f.totals.receiptCount}
                centerLabel="وصولی"
            />
            <Legend
                className="mt-5"
                items={items}
                formatValue={(v) => `${nfCompact.format(v)} ${CURRENCY}`}
            />
        </>
    );
}

export function MethodsCard({ year }) {
    return (
        <Card
            title="وصولی‌ها بر اساس روش پرداخت"
            hint={`سال ${nfYear.format(year)}`}
            icon={FaWallet}
            action={<SeeAll href={ROUTES.receipts} />}
        >
            <Suspense
                key={year}
                fallback={
                    <div aria-hidden="true">
                        <Bone className="mx-auto aspect-square w-44 rounded-full sm:w-48" />
                        <div className="mt-5 space-y-2.5">
                            {Array.from({ length: 3 }, (_, i) => (
                                <Bone
                                    key={i}
                                    className="h-4 w-full"
                                />
                            ))}
                        </div>
                    </div>
                }
            >
                <MethodsBody year={year} />
            </Suspense>
        </Card>
    );
}

/* ═════════════ بیشترین مانده‌ها ═════════════ */
export async function TopDebtorsCard() {
    const ov = await getStaffOverview();
    if (!ov) return <LoadError />;
    const { topDebtors } = ov;
    const max = Math.max(1, ...topDebtors.map((d) => Number(d.balance)));

    return (
        <Card
            title="بیشترین مانده حساب"
            hint="قراردادهایی که بیشترین مبلغ وصول‌نشده را دارند"
            icon={FaHandHoldingUsd}
            action={<SeeAll href={ROUTES.receipts} />}
        >
            {topDebtors.length === 0 ? (
                <EmptyState icon={FaCheckCircle}>
                    مانده‌ی وصول‌نشده‌ای وجود ندارد.
                </EmptyState>
            ) : (
                <ul className="space-y-2 max-h-80 overflow-auto">
                    {topDebtors.map((d, i) => {
                        const name = fullName(d);
                        const pct = Math.max(
                            6,
                            (Number(d.balance) / max) * 100,
                        );
                        return (
                            <>
                                <li key={d.id}>
                                    <Link
                                        href={ROUTES.user(d.user_id)}
                                        className={`${ROW} ${ROW_NEUTRAL} transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-amber-600 dark:hover:bg-night-900`}
                                    >
                                        <Avatar
                                            src={d.avatar_url}
                                            name={name}
                                            tone="danger"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p
                                                    className={`truncate text-xs font-medium ${STRONG}`}
                                                >
                                                    {name}
                                                </p>
                                                <span
                                                    className={`shrink-0 text-[0.6rem] text-center ${TONES.danger.text}`}
                                                    title={`${nf.format(
                                                        Math.round(d.balance),
                                                    )} ${CURRENCY}`}
                                                >
                                                    {nfCompact.format(
                                                        d.balance,
                                                    )}
                                                    <br />
                                                    (ريال)
                                                </span>
                                            </div>
                                            <div className="mt-2.5 h-1.5 rounded-full bg-night-700/10 dark:bg-cream-50/10">
                                                <div
                                                    className={`dash-grow-x h-full rounded-full ${TONES.danger.bar}`}
                                                    style={{
                                                        width: `${pct}%`,
                                                        "--i": i,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            </>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
export const TopDebtorsSkeleton = () => <ListSkeleton rows={5} />;
