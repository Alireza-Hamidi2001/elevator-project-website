// app/dashboard/admin/users/InvoiceCard.jsx
"use client";

import { useState } from "react";
import {
    FaCheckCircle,
    FaChevronDown,
    FaFileInvoice,
    FaRegCircle,
} from "react-icons/fa";
import InvoiceRowActionsMenu from "./InvoiceRowActionsMenu";
import { formatMoney } from "./invoiceFormat";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

const TH =
    "border border-amber-800/20 p-2 text-center font-medium dark:border-night-700";
const TD = "border border-amber-800/20 p-2 text-center dark:border-night-700";

export default function InvoiceCard({ invoice, onPrint, onDelete }) {
    const [isOpen, setIsOpen] = useState(false);

    const paid = (invoice.payments || []).reduce(
        (s, p) => s + Number(p.amount || 0),
        0,
    );
    const remaining = Number(invoice.grand_total) - paid;
    const isSettled = remaining <= 0;

    return (
        <div
            className={`group relative overflow-hidden rounded-xl ${BOX} transition-colors duration-300 ${
                isOpen ? "border-amber-800/50 dark:border-night-700" : ""
            }`}
        >
            {/* ───── هدر فاکتور (کلیک‌پذیر) ───── */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="relative grid w-full cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3 text-right text-night-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-600/60 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 dark:text-cream-50"
            >
                {/* نوار رنگی وضعیت */}
                <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 start-0 w-1 ${
                        isSettled ? "bg-emerald-500/80" : "bg-rose-500/80"
                    }`}
                />

                {/* آیکون */}
                <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${BOX}`}
                >
                    <FaFileInvoice
                        className="h-4 w-4 text-night-700/70 dark:text-cream-50/70"
                        aria-hidden="true"
                    />
                </span>

                {/* تاریخ و ساعت */}
                <span className="min-w-0 truncate text-sm leading-6">
                    {invoice.issued_date} <br />
                    <span className="text-xs text-night-700/70 dark:text-cream-50/60">
                        {invoice.issued_time}
                    </span>
                </span>

                {/* وضعیت + منو (در موبایل می‌رود ردیف دوم) */}
                <span className="order-last col-span-3 flex items-center justify-between gap-3 border-t border-amber-800/20 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-4 sm:border-0 sm:pt-0 dark:border-night-700">
                    {isSettled ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <FaCheckCircle
                                className="text-xs"
                                aria-hidden="true"
                            />
                            تسویه شده
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-600/40 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300">
                            <FaRegCircle
                                className="text-xs"
                                aria-hidden="true"
                            />
                            مانده: {formatMoney(remaining)}
                        </span>
                    )}

                    {/* منوی سه‌نقطه */}
                    <InvoiceRowActionsMenu
                        onPrint={onPrint}
                        onDelete={onDelete}
                    />
                </span>

                {/* فلش */}
                <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${BOX} text-night-700/70 dark:text-cream-50/70 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                >
                    <FaChevronDown
                        className="text-xs"
                        aria-hidden="true"
                    />
                </span>
            </button>

            {/* ───── بخش بازشونده (با انیمیشن نرم) ───── */}
            <div
                className={`grid transition-all duration-300 ease-out ${
                    isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                }`}
            >
                <div className="overflow-hidden">
                    <div className="border-t border-amber-800/20 dark:border-night-700">
                        <div className="overflow-x-auto px-3 py-3 sm:px-4">
                            <table className="w-full border-collapse text-xs">
                                <thead>
                                    <tr className="bg-amber-800/10 text-night-700/80 dark:bg-night-700/60 dark:text-cream-50/70">
                                        <th className={`${TH} text-right`}>
                                            شرح
                                        </th>
                                        <th className={TH}>قیمت (ریال)</th>
                                        <th className={TH}>تخفیف (ریال)</th>
                                        <th className={TH}>نهایی (ریال)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(invoice.invoice_items ?? []).map((it) => (
                                        <tr
                                            key={it.id}
                                            className="text-night-900 dark:text-cream-50"
                                        >
                                            <td className={`${TD} text-right`}>
                                                {it.description}
                                            </td>
                                            <td className={TD}>
                                                {formatMoney(it.price)}
                                            </td>
                                            <td className={TD}>
                                                {formatMoney(it.discount)}
                                            </td>
                                            <td className={TD}>
                                                {formatMoney(it.final_price)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
