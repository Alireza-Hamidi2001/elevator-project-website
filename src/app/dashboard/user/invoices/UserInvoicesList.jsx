// app/dashboard/user/invoices/UserInvoicesList.jsx
"use client";

import { useState } from "react";
import { FaFileInvoice, FaPrint, FaChevronDown } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";
import { printInvoice } from "@/lib/printInvoice";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

const ITEMS_PER_PAGE = 5;

export default function UserInvoicesList({ invoices, profile }) {
    const [currentPage, setCurrentPage] = useState(1);

    // محاسبات صفحه‌بندی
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
            <div className="space-y-3">
                {currentInvoices.map((inv) => (
                    <details
                        key={inv.id}
                        className="group rounded-xl border border-night-700/10 bg-white p-4 shadow-sm open:bg-night-700/5 dark:border-cream-50/10 dark:bg-night-800 dark:open:bg-cream-50/5"
                    >
                        <summary className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                            <div className="flex items-center gap-2">
                                <FaFileInvoice className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <span
                                    className={`font-semibold text-night-900 dark:text-cream-50 ${estedad.className}`}
                                >
                                    فاکتور {inv.issued_date} — {inv.issued_time}
                                </span>
                                <FaChevronDown className="h-3 w-3 text-night-700/50 transition-transform duration-200 group-open:rotate-180 dark:text-cream-50/50" />
                            </div>
                            <div className="flex items-center gap-4">
                                <span
                                    className={`font-bold text-lg text-night-900 dark:text-cream-50 ${estedad.className}`}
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
                                    className={`inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700 ${estedad.className}`}
                                >
                                    <FaPrint className="h-3.5 w-3.5" />
                                    پرینت
                                </button>
                            </div>
                        </summary>

                        <div className="mt-4 overflow-x-auto border-t border-night-700/10 pt-4 dark:border-cream-50/10">
                            <table
                                className={`w-full border-collapse text-sm ${estedad.className}`}
                            >
                                <thead>
                                    <tr className="bg-night-700/5 text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                                        <th className="border border-night-700/10 p-2 text-right dark:border-cream-50/10">
                                            شرح
                                        </th>
                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                            قیمت
                                        </th>
                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                            تخفیف
                                        </th>
                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                            نهایی
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(inv.invoice_items ?? []).map((it) => (
                                        <tr
                                            key={it.id}
                                            className="text-night-800 dark:text-cream-50"
                                        >
                                            <td className="border border-night-700/10 p-2 text-right dark:border-cream-50/10">
                                                {it.description}
                                            </td>
                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
                                                {toFaDigits(
                                                    Number(
                                                        it.price ?? 0,
                                                    ).toLocaleString("en-US"),
                                                )}
                                            </td>
                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
                                                {toFaDigits(
                                                    Number(
                                                        it.discount ?? 0,
                                                    ).toLocaleString("en-US"),
                                                )}
                                            </td>
                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
                                                {toFaDigits(
                                                    Number(
                                                        it.final_price ?? 0,
                                                    ).toLocaleString("en-US"),
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </details>
                ))}
            </div>

            {/* صفحه‌بندی */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="rounded-lg bg-night-700/5 px-4 py-2 text-sm font-medium text-night-700 transition hover:bg-night-700/10 disabled:opacity-40 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15"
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
                                    className={`h-9 w-9 rounded-lg text-sm font-medium transition ${
                                        currentPage === page
                                            ? "bg-blue-600 text-white"
                                            : "bg-night-700/5 text-night-700 hover:bg-night-700/10 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15"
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
                        className="rounded-lg bg-night-700/5 px-4 py-2 text-sm font-medium text-night-700 transition hover:bg-night-700/10 disabled:opacity-40 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15"
                    >
                        بعدی
                    </button>
                </div>
            )}
        </div>
    );
}
