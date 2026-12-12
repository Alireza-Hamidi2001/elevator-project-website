// app/dashboard/user/invoices/UserInvoicesList.jsx
"use client";

import { useState } from "react";
import { FaFileInvoice, FaPrint, FaChevronDown } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";
import { printInvoice } from "@/_lib/printInvoice";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

const ITEMS_PER_PAGE = 5;

export default function UserInvoicesList({ invoices, profile }) {
    const [currentPage, setCurrentPage] = useState(1);
    // 👈 state برای باز/بسته شدن هر فاکتور (کلید = id فاکتور)
    const [openInvoiceId, setOpenInvoiceId] = useState(null);

    const totalPages = Math.ceil(invoices.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentInvoices = invoices.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE,
    );

    function goToPage(page) {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    }

    function toggleInvoice(id) {
        setOpenInvoiceId((prev) => (prev === id ? null : id));
    }

    if (invoices.length === 0) {
        return (
            <div
                className={`flex flex-col items-center justify-center gap-3 py-16 text-night-700/60 dark:text-cream-50/60 ${estedad.className}`}
            >
                <FaFileInvoice className="h-10 w-10 opacity-40" />
                <p className="text-sm">هنوز فاکتوری برای شما ثبت نشده است.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* لیست فاکتورها */}
            <div className="space-y-3 sm:space-y-4">
                {currentInvoices.map((inv) => {
                    const isOpen = openInvoiceId === inv.id;

                    return (
                        <div
                            key={inv.id}
                            className={`group overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 transition-colors duration-300 dark:border-night-700 dark:bg-night-800 ${
                                isOpen
                                    ? "border-amber-800/50 dark:border-night-700"
                                    : ""
                            }`}
                        >
                            {/* ───── هدر: کلیک‌پذیر ───── */}
                            <button
                                type="button"
                                onClick={() => toggleInvoice(inv.id)}
                                className="relative grid w-full cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/60 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5"
                            >
                                {/* نوار رنگی */}
                                <span
                                    aria-hidden="true"
                                    className="absolute inset-y-0 start-0 w-0.5 border border-blue-600 bg-blue-600/80"
                                />

                                {/* آیکون */}
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 text-sky-700 border border-sky-700/50 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                    <FaFileInvoice className="h-5 w-5" />
                                </span>

                                {/* عنوان */}
                                <span
                                    className={`min-w-0 truncate text-sm font-semibold text-night-900 dark:text-cream-50 ${estedad.className}`}
                                >
                                    {inv.issued_date} <br /> {inv.issued_time}
                                </span>

                                {/* مبلغ + پرینت */}
                                <span className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                    <span
                                        className={`text-lg font-bold text-night-900 dark:text-cream-50 ${estedad.className}`}
                                    >
                                        {toFaDigits(
                                            Number(
                                                inv.grand_total ?? 0,
                                            ).toLocaleString("en-US"),
                                        )}{" "}
                                        ریال
                                    </span>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            printInvoice(inv, profile);
                                        }}
                                        className={`inline-flex items-center gap-1.5 rounded-sm border border-blue-600 bg-blue-600/10 px-3 py-1.5 text-sm font-medium text-blue-700 transition hover:bg-blue-600/20 dark:text-blue-400 ${estedad.className}`}
                                    >
                                        <FaPrint className="h-3.5 w-3.5" />
                                        پرینت
                                    </button>
                                </span>

                                {/* فلش */}
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 text-night-700/70 transition-transform duration-300 dark:border-white/20 dark:bg-night-700 dark:text-cream-50/70 ${
                                        isOpen ? "rotate-180" : ""
                                    }`}
                                >
                                    <FaChevronDown className="text-xs" />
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
                                    <div className="border-t border-cream-300 dark:border-night-700">
                                        <div className="overflow-x-auto bg-amber-800/10 px-4 py-4 sm:px-5 dark:bg-night-900/50">
                                            <table
                                                className={`w-full border-collapse text-sm ${estedad.className}`}
                                            >
                                                <thead>
                                                    <tr className="bg-amber-800/15 text-night-700/80 dark:bg-night-700 dark:text-cream-50/70">
                                                        <th className="border border-amber-800/20 p-2 text-right dark:border-night-700">
                                                            شرح
                                                        </th>
                                                        <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                            قیمت
                                                        </th>
                                                        <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                            تخفیف
                                                        </th>
                                                        <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                            نهایی
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(
                                                        inv.invoice_items ?? []
                                                    ).map((it) => (
                                                        <tr
                                                            key={it.id}
                                                            className="text-night-800 dark:text-cream-50"
                                                        >
                                                            <td className="border border-amber-800/20 p-2 text-right dark:border-night-700">
                                                                {it.description}
                                                            </td>
                                                            <td className="border border-amber-800/20 p-2 text-center dark:border-night-700">
                                                                {toFaDigits(
                                                                    Number(
                                                                        it.price ??
                                                                            0,
                                                                    ).toLocaleString(
                                                                        "en-US",
                                                                    ),
                                                                )}
                                                            </td>
                                                            <td className="border border-amber-800/20 p-2 text-center dark:border-night-700">
                                                                {toFaDigits(
                                                                    Number(
                                                                        it.discount ??
                                                                            0,
                                                                    ).toLocaleString(
                                                                        "en-US",
                                                                    ),
                                                                )}
                                                            </td>
                                                            <td className="border border-amber-800/20 p-2 text-center dark:border-night-700">
                                                                {toFaDigits(
                                                                    Number(
                                                                        it.final_price ??
                                                                            0,
                                                                    ).toLocaleString(
                                                                        "en-US",
                                                                    ),
                                                                )}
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
                })}
            </div>

            {/* صفحه‌بندی */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="rounded-sm border border-amber-800/30 bg-amber-800/10 px-4 py-2 text-sm font-medium text-night-700 transition hover:bg-amber-800/20 disabled:opacity-40 dark:border-night-700 dark:bg-night-800 dark:text-cream-50 dark:hover:bg-night-700"
                    >
                        قبلی
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: totalPages }).map((_, idx) => {
                            const page = idx + 1;
                            return (
                                <button
                                    key={page}
                                    onClick={() => goToPage(page)}
                                    className={`h-9 w-9 rounded-sm border text-sm font-medium transition ${
                                        currentPage === page
                                            ? "border-blue-600 bg-blue-600 text-white"
                                            : "border-amber-800/30 bg-amber-800/10 text-night-700 hover:bg-amber-800/20 dark:border-night-700 dark:bg-night-800 dark:text-cream-50 dark:hover:bg-night-700"
                                    }`}
                                >
                                    {toFaDigits(page)}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="rounded-sm border border-amber-800/30 bg-amber-800/10 px-4 py-2 text-sm font-medium text-night-700 transition hover:bg-amber-800/20 disabled:opacity-40 dark:border-night-700 dark:bg-night-800 dark:text-cream-50 dark:hover:bg-night-700"
                    >
                        بعدی
                    </button>
                </div>
            )}
        </div>
    );
}
