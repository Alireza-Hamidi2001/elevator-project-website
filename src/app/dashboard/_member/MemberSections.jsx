// app/dashboard/_member/MemberSections.jsx
// بخش‌های داشبورد «کاربر عادی» و «تکنسین».
// داده‌ی کاربر عادی با RLS فقط مال خودش است؛ هیچ فیلتر امنیتی دستی لازم نیست.
import Link from "next/link";
import {
    FaCalendarAlt,
    FaCheckCircle,
    FaEnvelope,
    FaFileContract,
    FaFileInvoiceDollar,
    FaIdCard,
    FaMapMarkerAlt,
    FaPhone,
    FaReceipt,
    FaTools,
    FaWallet,
    FaWpforms,
} from "react-icons/fa";
import PersianNumber from "@/app/components/PersianNumber";
import { formatDate } from "@/_lib/jalali";
import { getMemberOverview } from "@/_lib/services/dashboard-service";
import {
    Bone,
    CURRENCY,
    Card,
    Count,
    DonutSkeleton,
    EmptyState,
    INNER,
    ListSkeleton,
    LoadError,
    METHOD_LABELS,
    MUTED,
    ROUTES,
    ROW,
    ROW_NEUTRAL,
    SeeAll,
    SkelCard,
    STRONG,
    StatTile,
    TONES,
    money,
    nf,
    nfCompact,
} from "../_ui/primitives";
import { DonutChart, Legend } from "../_ui/charts";
import { IoReceipt } from "react-icons/io5";
import Test from "../_staff/test";

const CONTRACT_TONE = {
    ok: "ok",
    warning: "warning",
    expired: "danger",
    draft: "info",
    cancelled: "muted",
};

/* ═════════════ ۴ کاشی آمار ═════════════ */
export async function MemberStat({ kind, userId }) {
    const ov = await getMemberOverview(userId);
    if (!ov) return <LoadError />;
    const { current, billing, pendingProformas } = ov;

    switch (kind) {
        case "contract": {
            if (!current)
                return (
                    <StatTile
                        icon={FaCalendarAlt}
                        tone="muted"
                        kind="text"
                        label="قرارداد"
                        value="ثبت نشده"
                        href={ROUTES.myContracts}
                    />
                );
            const tone = CONTRACT_TONE[current.tone];
            if (current.tone === "ok" || current.tone === "warning")
                return (
                    <StatTile
                        icon={FaCalendarAlt}
                        tone={tone}
                        label="مانده تا پایان قرارداد"
                        value={Math.max(0, current.remainingDays ?? 0)}
                        unit="روز"
                        sub={`پایان: ${formatDate(current.endDate)}`}
                        href={ROUTES.myContracts}
                    />
                );
            const text = {
                expired: "منقضی شده",
                draft: "در انتظار تأیید",
                cancelled: "لغوشده",
            }[current.tone];
            return (
                <StatTile
                    icon={FaCalendarAlt}
                    tone={tone}
                    kind="text"
                    label="وضعیت قرارداد"
                    value={text}
                    href={ROUTES.myContracts}
                />
            );
        }
        case "balance":
            return (
                <StatTile
                    icon={FaWallet}
                    tone={billing.balance > 0 ? "warning" : "ok"}
                    kind="money"
                    unit={CURRENCY}
                    label="مانده حساب"
                    value={Math.max(0, billing.balance)}
                    sub={
                        billing.balance < 0
                            ? `اضافه‌پرداخت: ${nfCompact.format(
                                  -billing.balance,
                              )} ${CURRENCY}`
                            : `از مجموع ${nfCompact.format(
                                  billing.debt,
                              )} ${CURRENCY} بدهی`
                    }
                />
            );
        case "paid": {
            const pct =
                billing.debt > 0
                    ? Math.min(
                          100,
                          Math.round((billing.paid / billing.debt) * 100),
                      )
                    : null;
            return (
                <StatTile
                    icon={FaReceipt}
                    tone="ok"
                    kind="money"
                    unit={CURRENCY}
                    label="مجموع پرداختی"
                    value={billing.paid}
                    sub={
                        pct === null
                            ? "هنوز پرداختی ثبت نشده"
                            : `${nf.format(pct)}٪ از بدهی پرداخت شده`
                    }
                />
            );
        }
        default:
            return (
                <StatTile
                    icon={FaFileInvoiceDollar}
                    tone={pendingProformas.count > 0 ? "warning" : "ok"}
                    label="پیش‌فاکتور"
                    value={pendingProformas.count}
                    href={ROUTES.myProformas}
                    sub={
                        pendingProformas.count > 0
                            ? "برای دیدن جزییات کلیک کنید"
                            : "موردی برای نمایش وجود ندارد"
                    }
                />
            );
    }
}

/* ═════════════ قرارداد (نوار زمانی) ═════════════ */
function badgeText(c) {
    switch (c.tone) {
        case "expired":
            return "قرارداد منقضی شده است";
        case "draft":
            return "در انتظار تأیید";
        case "cancelled":
            return "لغوشده";
        default:
            return c.remainingDays === 0
                ? "امروز پایان می‌یابد"
                : `${nf.format(c.remainingDays)} روز تا پایان قرارداد`;
    }
}

export async function ContractCard({ userId }) {
    const ov = await getMemberOverview(userId);
    if (!ov) return <LoadError />;
    const c = ov.current;

    return (
        <Card
            title="قرارداد من"
            hint="پیشرفت زمان قرارداد جاری"
            icon={FaCalendarAlt}
            action={<SeeAll href={ROUTES.myContracts} />}
        >
            {!c ? (
                <EmptyState icon={FaFileContract}>
                    هنوز قراردادی برای شما ثبت نشده است.
                </EmptyState>
            ) : (
                <ContractBody
                    c={c}
                    others={ov.otherContracts}
                />
            )}
        </Card>
    );
}

function ContractBody({ c, others }) {
    const t = TONES[CONTRACT_TONE[c.tone]];
    const showBar =
        c.progress !== null && ["ok", "warning", "expired"].includes(c.tone);
    const pct = showBar ? Math.round(c.progress) : 0;

    return (
        <div className="flex flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`text-sm ${MUTED}`}>
                    {c.number ? (
                        <>
                            قرارداد شماره <PersianNumber value={c.number} />
                        </>
                    ) : (
                        "قرارداد"
                    )}
                </p>
                <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${t.border} ${t.soft} ${t.text}`}
                >
                    {badgeText(c)}
                </span>
            </div>

            {showBar ? (
                <div className="mt-6">
                    <div className="flex items-end justify-between gap-3">
                        <div
                            className={`flex items-baseline gap-1 font-bold ${t.text}`}
                        >
                            <Count
                                value={pct}
                                className="text-4xl leading-none"
                            />
                            <span className="text-lg leading-none">٪</span>
                            <span
                                className={`ms-1 text-xs font-medium ${MUTED}`}
                            >
                                از زمان قرارداد سپری شده
                            </span>
                        </div>
                        {c.totalDays !== null && (
                            <p className={`text-xs ${MUTED}`}>
                                <PersianNumber value={c.elapsedDays} /> از{" "}
                                <PersianNumber value={c.totalDays} /> روز
                            </p>
                        )}
                    </div>

                    <div
                        role="progressbar"
                        aria-label="پیشرفت زمان قرارداد"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="relative mt-4 h-3 rounded-full bg-night-700/10 dark:bg-cream-50/10"
                    >
                        <div
                            className={`dash-grow-x absolute inset-y-0 start-0 rounded-full ${t.bar}`}
                            style={{ width: `${pct}%` }}
                        />
                        <span
                            aria-hidden="true"
                            className="dash-pop absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-[3px] bg-white dark:bg-night-900 ltr:-translate-x-1/2 rtl:translate-x-1/2"
                            style={{
                                insetInlineStart: `${pct}%`,
                                borderColor: t.hex,
                            }}
                        />
                    </div>
                </div>
            ) : (
                c.tone === "draft" && (
                    <p
                        className={`mt-6 rounded-xl border border-dashed border-blue-700/30 p-4 text-sm leading-7 ${MUTED}`}
                    >
                        این قرارداد هنوز فعال نشده است. پس از تأیید، پیشرفت زمان
                        آن در همین بخش نمایش داده می‌شود.
                    </p>
                )
            )}

            <div className="mt-auto grid grid-cols-2 gap-4 pt-6">
                <div>
                    <p className={`text-xs ${MUTED}`}>شروع قرارداد</p>
                    <p className={`mt-1 text-sm font-medium ${STRONG}`}>
                        {formatDate(c.startDate)}
                    </p>
                </div>
                <div className="text-end">
                    <p className={`text-xs ${MUTED}`}>پایان قرارداد</p>
                    <p className={`mt-1 text-sm font-medium ${STRONG}`}>
                        {formatDate(c.endDate)}
                    </p>
                </div>
            </div>

            {others > 0 && (
                <p className={`mt-4 text-xs ${MUTED}`}>
                    {nf.format(others)} قرارداد دیگر هم دارید.{" "}
                    <SeeAll href={ROUTES.myContracts}>مشاهده</SeeAll>
                </p>
            )}
        </div>
    );
}

export function ContractSkeleton() {
    return (
        <SkelCard>
            <div className="flex items-center justify-between">
                <Bone className="h-5 w-32" />
                <Bone className="h-7 w-40 rounded-full" />
            </div>
            <Bone className="mt-6 h-10 w-56 max-w-full" />
            <Bone className="mt-4 h-3 w-full rounded-full" />
            <div className="mt-auto grid grid-cols-2 gap-4 pt-8">
                <Bone className="h-10" />
                <Bone className="h-10" />
            </div>
        </SkelCard>
    );
}

/* ═════════════ وضعیت حساب (دونات) ═════════════ */
export async function AccountCard({ userId }) {
    const ov = await getMemberOverview(userId);
    if (!ov) return <LoadError />;
    const { debt, paid, balance } = ov.billing;

    const pct =
        debt > 0
            ? Math.max(0, Math.min(100, Math.round((paid / debt) * 100)))
            : 0;
    const items = [
        { key: "debt", label: "کل بدهی", value: debt, color: TONES.info.hex },
        { key: "paid", label: "پرداخت‌شده", value: paid, color: TONES.ok.hex },
        balance < 0
            ? {
                  key: "over",
                  label: "اضافه‌پرداخت",
                  value: -balance,
                  color: TONES.info.hex,
              }
            : {
                  key: "balance",
                  label: "مانده",
                  value: balance,
                  color: TONES.danger.hex,
              },
    ];

    return (
        <Card
            title="وضعیت حساب"
            hint="بر اساس قراردادهای تأییدشده"
            icon={FaWallet}
        >
            {debt <= 0 && paid <= 0 ? (
                <EmptyState icon={FaCheckCircle}>
                    هنوز مبلغی برای پرداخت ثبت نشده است.
                </EmptyState>
            ) : (
                <>
                    <DonutChart
                        segments={[
                            {
                                key: "paid",
                                label: "پرداخت‌شده",
                                value: Math.min(paid, debt),
                                color: TONES.ok.hex,
                            },
                            {
                                key: "rest",
                                label: "مانده",
                                value: Math.max(0, balance),
                                color: TONES.danger.hex,
                            },
                        ]}
                        centerValue={pct}
                        centerSuffix="٪"
                        centerLabel="پرداخت‌شده"
                    />
                    <Legend
                        className="mt-5"
                        items={items}
                        formatValue={money}
                    />
                </>
            )}
        </Card>
    );
}
export const AccountSkeleton = () => <DonutSkeleton legend={3} />;

/* ═════════════ پیش‌فاکتورهای در انتظار ═════════════ */
export async function MemberProformasCard({ userId }) {
    const ov = await getMemberOverview(userId);
    if (!ov) return <LoadError />;
    const { count, items } = ov.pendingProformas;

    return (
        <Card
            title="پیش‌فاکتورهای شما"
            hint="لیست پیش فاکتورهای شما"
            icon={FaWpforms}
            action={<SeeAll href={ROUTES.myProformas} />}
        >
            {items.length === 0 ? (
                <EmptyState icon={FaCheckCircle}>
                    پیش فاکتور تایید شده ای برای شما ثبت نشده است.
                </EmptyState>
            ) : (
                <>
                    <ul className="space-y-2 max-h-80 overflow-y-auto">
                        {items.map((p) => (
                            <li key={p.id}>
                                <Link
                                    href={ROUTES.myProformas}
                                    className={`${ROW} ${ROW_NEUTRAL} transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-amber-600 dark:hover:bg-night-900`}
                                >
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONES.warning.soft} ${TONES.warning.text}`}
                                    >
                                        <FaFileInvoiceDollar
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p
                                            className={`truncate text-sm font-medium ${STRONG}`}
                                        >
                                            {p.title || "پیش‌فاکتور"}
                                        </p>
                                        <p
                                            className={`mt-0.5 truncate text-[11px] ${MUTED}`}
                                        >
                                            {formatDate(p.created_at)}
                                        </p>
                                    </div>
                                    <span
                                        className={`shrink-0 text-xs font-bold ${STRONG}`}
                                    >
                                        {nfCompact.format(p.amount)}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {count > items.length && (
                        <p className={`mt-3 text-center text-xs ${MUTED}`}>
                            {nf.format(count - items.length)} پیش‌فاکتور دیگر هم
                            در انتظار است.
                        </p>
                    )}
                </>
            )}
        </Card>
    );
}
export const MemberProformasSkeleton = () => <ListSkeleton rows={3} />;

/* ═════════════ آخرین پرداخت‌ها ═════════════ */
export async function ReceiptsCard({ userId }) {
    const ov = await getMemberOverview(userId);
    if (!ov) return <LoadError />;

    return (
        <Card
            title="آخرین پرداخت‌ها"
            hint="وصولی‌های ثبت‌شده برای قراردادهای شما"
            icon={IoReceipt}
            action={<SeeAll href={ROUTES.myReceipts} />}
        >
            {ov.receipts.length === 0 ? (
                <EmptyState icon={FaReceipt}>
                    هنوز پرداختی ثبت نشده است.
                </EmptyState>
            ) : (
                <ul className="space-y-2 max-h-80 overflow-y-auto">
                    {ov.receipts.map((r) => (
                        <li
                            key={r.id}
                            className={`${ROW} ${ROW_NEUTRAL}`}
                        >
                            <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONES.ok.soft} ${TONES.ok.text}`}
                            >
                                <FaReceipt
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p
                                    className={`truncate text-sm font-medium ${STRONG}`}
                                >
                                    {METHOD_LABELS[r.method] ??
                                        r.method ??
                                        "پرداخت"}
                                </p>
                                <p
                                    className={`mt-0.5 truncate text-[11px] ${MUTED}`}
                                >
                                    {formatDate(r.payment_date)}
                                </p>
                            </div>
                            <span
                                className={`shrink-0 text-xs font-bold ${TONES.ok.text}`}
                                title={`${nf.format(
                                    Math.round(r.amount),
                                )} ${CURRENCY}`}
                            >
                                {nfCompact.format(r.amount)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
export const ReceiptsSkeleton = () => <ListSkeleton rows={4} />;

/* ═════════════ اطلاعات پروفایل (بدون واکشی؛ از profile) ═════════════ */
export function ProfileInfoCard({ profile }) {
    const items = [
        {
            icon: FaPhone,
            label: "شماره تلفن",
            value: profile.phone,
            ltr: true,
            numeric: true,
        },
        {
            icon: FaIdCard,
            label: "کد ملی",
            value: profile.national_id,
            numeric: true,
        },
        { icon: FaEnvelope, label: "ایمیل", value: profile.email, ltr: true },
        { icon: FaMapMarkerAlt, label: "آدرس", value: profile.address },
    ];

    return (
        <Card
            title="اطلاعات من"
            hint="اطلاعات ثبت‌شده در پروفایل شما"
        >
            <dl className="space-y-2">
                {items.map(({ icon: Icon, label, value, ltr, numeric }) => (
                    <div
                        key={label}
                        className={`${INNER} flex items-start gap-3 p-3`}
                    >
                        <div className="flex justify-center items-center w-6 h-6 bg-cream-100 dark:bg-night-700 border border-amber-800/30 dark:border-white/30 rounded-sm ">
                            <Icon
                                className={`text-[0.7rem]`}
                                aria-hidden="true"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <dt className={`text-xs ${MUTED}`}>{label}</dt>
                            <dd
                                dir={ltr && value ? "ltr" : undefined}
                                className={`mt-0.5 break-words text-sm font-medium leading-6 ${
                                    ltr && value ? "text-right" : ""
                                } ${value ? STRONG : MUTED}`}
                            >
                                {!value ? (
                                    "—"
                                ) : numeric ? (
                                    <PersianNumber value={value} />
                                ) : (
                                    value
                                )}
                            </dd>
                        </div>
                    </div>
                ))}
            </dl>
        </Card>
    );
}

/* ═════════════ تکنسین: جای وظایف (فعلاً خالی) ═════════════ */
export function TasksPlaceholderCard() {
    return (
        <Card
            title="وظایف من"
            hint="درخواست‌های سرویس و تعمیرات"
            icon={FaTools}
        >
            <EmptyState icon={FaTools}>
                وظایف تکنسین هنوز تعریف نشده است. بعد از تعریف، فهرست کارهای شما
                در همین بخش نمایش داده می‌شود.
            </EmptyState>
        </Card>
    );
}
