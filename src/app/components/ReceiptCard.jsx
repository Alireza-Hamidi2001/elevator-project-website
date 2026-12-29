// app/components/ReceiptCard.jsx
import Accordion from "@/app/components/Accordion";
import {
    FaMoneyBillWave,
    FaRegCalendarAlt,
    FaRegClock,
    FaFileContract,
    FaUser,
    FaUniversity,
} from "react-icons/fa";
import {
    METHOD_LABELS,
    BANK_LABELS,
    formatDay,
    formatTime,
    formatRial,
    fullName,
} from "@/_lib/receipt";
import { PiHandDeposit } from "react-icons/pi";
import { BsBank } from "react-icons/bs";

function DetailItem({ label, children, className = "" }) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-lg border border-cream-300 bg-cream-50 px-3 lg:px-2 py-2.5 dark:border-night-700 dark:bg-night-800 ${className}`}
        >
            <dt className="text-[0.6rem] hidden sm:block text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="text-xs text-night-900 dark:text-cream-50 break-words">
                {children || "—"}
            </dd>
        </div>
    );
}

export default function ReceiptCard({
    receipt,
    contractNumberLabel,
    customerName = null,
}) {
    const methodLabel = METHOD_LABELS[receipt.method] ?? "—";
    const bankLabel = receipt.bank
        ? BANK_LABELS[receipt.bank] ?? receipt.bank
        : null;
    const creator = fullName(receipt.creator);

    return (
        <Accordion
            summary={
                <div className="flex items-center justify-start gap-1">
                    <span
                        aria-hidden="true"
                        className="absolute inset-y-0 start-0 w-0.5 bg-emerald-600/80 border border-emerald-600"
                    />

                    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-700/50 bg-emerald-100 text-emerald-700 sm:h-12 sm:w-12 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <FaMoneyBillWave />
                    </span>

                    <span className="block min-w-0 ">
                        <span className="flex items-center gap-2 truncate text-xs sm:text-sm text-night-900 dark:text-cream-50">
                            {formatRial(receipt.amount)}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[0.6rem] text-night-700/70 dark:text-cream-50/60">
                            <span className="truncate">
                                {customerName ? (
                                    <p>
                                        {customerName}-{contractNumberLabel}
                                    </p>
                                ) : (
                                    contractNumberLabel || "بدون قرارداد"
                                )}
                            </span>
                        </span>
                    </span>

                    <span className="col-span-3 mr-auto flex items-center justify-between gap-1 border-t border-cream-300/70 sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                        <div className="flex flex-col gap-1 sm:flex-row justify-center">
                            <span className="inline-flex justify-center items-center gap-1 rounded-sm border border-emerald-600/40 bg-emerald-500/10 px-1.5 sm:px-2.5 sm:py-1 sm:text-[0.75rem] text-[0.6rem] text-emerald-700 dark:text-emerald-300">
                                <PiHandDeposit className="hidden sm:block h-3 w-3" />
                                {methodLabel}
                            </span>

                            {bankLabel && (
                                <span className="inline-flex items-center gap-1 rounded-sm border border-sky-600/40 bg-sky-500/10 px-1 sm:px-2.5 sm:py-1 sm:text-[0.75rem] text-[0.5rem] text-sky-700 dark:text-sky-300">
                                    <BsBank className="hidden sm:block h-2.5 w-2.5" />
                                    {bankLabel}
                                </span>
                            )}
                        </div>

                        <span className="flex flex-col sm:gap-1 sm:text-[0.75rem] text-[0.6rem] text-night-700/70 dark:text-cream-50/60">
                            <span className="inline-flex items-center gap-1">
                                <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                {formatDay(receipt.payment_date)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <FaRegClock className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                {formatTime(receipt.payment_date)}
                            </span>
                        </span>
                    </span>
                </div>
            }
        >
            <div>
                <dl className="grid grid-cols-3 gap-2 lg:gap-1 bg-amber-800/10 px-3 lg:px-2 py-4 sm:grid-cols-4 lg:grid-cols-8 dark:bg-night-900/50">
                    <DetailItem label="مبلغ وصولی">
                        {formatRial(receipt.amount)}
                    </DetailItem>
                    <DetailItem label="روش پرداخت">{methodLabel}</DetailItem>
                    {bankLabel && (
                        <DetailItem>
                            <span className="inline-flex items-center gap-1.5">
                                <FaUniversity className="h-3 w-3 opacity-60" />
                                {bankLabel}
                            </span>
                        </DetailItem>
                    )}
                    <DetailItem label="مربوط به">
                        {contractNumberLabel}
                    </DetailItem>
                    {customerName && (
                        <DetailItem label="مشتری">{customerName}</DetailItem>
                    )}
                    <DetailItem label="تاریخ پرداخت">
                        {formatDay(receipt.payment_date)}
                    </DetailItem>
                    <DetailItem label="تاریخ ثبت">
                        {formatDay(receipt.created_at)} —{" "}
                        {formatTime(receipt.created_at)}
                    </DetailItem>
                    <DetailItem label="ثبت‌کننده">
                        {creator ? (
                            <span className="inline-flex items-center gap-1.5">
                                <FaUser className="h-3 w-3 opacity-60" />
                                {creator}
                            </span>
                        ) : (
                            "—"
                        )}
                    </DetailItem>
                    <DetailItem
                        label="توضیحات"
                        className="col-span-full"
                    >
                        {receipt.note}
                    </DetailItem>
                </dl>
            </div>
        </Accordion>
    );
}
