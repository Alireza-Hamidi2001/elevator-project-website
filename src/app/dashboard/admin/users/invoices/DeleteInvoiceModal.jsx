// app/dashboard/admin/users/DeleteInvoiceModal.jsx
"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { LuTrash2, LuX } from "react-icons/lu";
import { FaExclamationTriangle } from "react-icons/fa";
import { almarai, estedad } from "@/app/_fonts/fonts";
import { formatMoney } from "./invoiceFormat";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

export default function DeleteInvoiceModal({
    invoice,
    onClose,
    onConfirm,
    pending,
    error,
}) {
    const cancelRef = useRef(null);
    const open = Boolean(invoice);

    // قفل اسکرول + بستن با Esc + فوکوس روی «انصراف» (گزینه امن‌تر)
    useEffect(() => {
        if (!open) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKey(e) {
            if (e.key === "Escape" && !pending) onClose();
        }
        document.addEventListener("keydown", onKey);

        const focusTimer = setTimeout(
            () => cancelRef.current?.focus({ preventScroll: true }),
            80,
        );

        return () => {
            clearTimeout(focusTimer);
            document.body.style.overflow = prev;
            document.removeEventListener("keydown", onKey);
        };
    }, [open, pending, onClose]);

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[130] flex items-center justify-center p-4"
            dir="rtl"
        >
            {/* بک‌دراپ */}
            <div
                onClick={() => !pending && onClose()}
                className="absolute inset-0 animate-[fadeIn_200ms_ease-out] bg-night-950/50 backdrop-blur-md dark:bg-night-950/70"
            />

            {/* کارت مودال */}
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-invoice-title"
                aria-describedby="delete-invoice-desc"
                className={`${estedad.className} relative w-full max-w-lg animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] overflow-hidden rounded-xl border border-amber-800/30 bg-white shadow-2xl shadow-night-950/25 dark:border-night-700 dark:bg-night-900 dark:shadow-black/60`}
            >
                {/* درخشش ملایم بالای کارت */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-amber-800/10 via-amber-800/5 to-transparent dark:from-amber-400/10 dark:via-amber-400/5"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 left-1/2 h-32 w-48 -translate-x-1/2 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-500/10"
                />

                {/* دکمه بستن */}
                <button
                    type="button"
                    onClick={() => !pending && onClose()}
                    disabled={pending}
                    aria-label="بستن"
                    className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-cream-50/70 dark:hover:text-red-400`}
                >
                    <LuX
                        className="h-4 w-4"
                        aria-hidden="true"
                    />
                </button>

                <div className="relative px-6 pb-6 pt-9 sm:px-8">
                    {/* آیکون */}
                    <div className="relative mx-auto w-fit">
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-2xl bg-red-500/20 blur-xl motion-safe:animate-pulse"
                        />
                        <div
                            className={`relative flex h-16 w-16 items-center justify-center rounded-2xl ${BOX}`}
                        >
                            <LuTrash2
                                className="h-7 w-7 text-red-600 dark:text-red-400"
                                aria-hidden="true"
                            />
                        </div>
                    </div>

                    {/* متن */}
                    <h2
                        id="delete-invoice-title"
                        className={`${almarai.className} mt-5 text-center text-xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        حذف فاکتور
                    </h2>
                    <p
                        id="delete-invoice-desc"
                        className="mt-2 text-center text-sm leading-6 text-night-700/70 dark:text-cream-50/60"
                    >
                        آیا مطمئن هستید که می‌خواهید این فاکتور را حذف کنید؟
                    </p>

                    {/* خلاصه فاکتور */}
                    <dl
                        className={`mt-4 space-y-2 rounded-xl ${BOX} px-3.5 py-3 text-xs`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-night-700/70 dark:text-cream-50/60">
                                تاریخ و ساعت
                            </dt>
                            <dd className="font-medium text-night-900 dark:text-cream-50">
                                {invoice.issued_date} — {invoice.issued_time}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-night-700/70 dark:text-cream-50/60">
                                مبلغ کل
                            </dt>
                            <dd className="font-medium text-night-900 dark:text-cream-50">
                                {formatMoney(invoice.grand_total)} ریال
                            </dd>
                        </div>
                    </dl>

                    {/* هشدار */}
                    <div
                        className={`mt-3 flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-yellow-700 dark:text-yellow-500`}
                    >
                        <FaExclamationTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 "
                            aria-hidden="true"
                        />
                        <p className="text-xs leading-5  ">
                            این فاکتور برای همیشه حذف می‌شود و این کار قابل
                            بازگشت نیست.
                        </p>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-3 text-center text-xs text-red-500"
                        >
                            {error}
                        </p>
                    )}

                    {/* جداکننده */}
                    <div className="my-5 h-px bg-linear-to-l from-transparent via-night-700/10 to-transparent dark:via-cream-50/10" />

                    {/* دکمه‌ها */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            ref={cancelRef}
                            type="button"
                            onClick={onClose}
                            disabled={pending}
                            className={`w-full cursor-pointer rounded-sm ${BOX} py-2.5 text-sm font-medium text-night-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-800/60 hover:shadow-lg hover:shadow-amber-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:text-cream-50 dark:hover:border-amber-400/40 dark:hover:shadow-black/40`}
                        >
                            انصراف
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={pending}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-red-300/50 bg-red-800/15 py-2.5 text-sm font-medium text-red-600 transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-800/25 hover:shadow-lg hover:shadow-red-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:bg-red-800/10 disabled:hover:translate-y-0 dark:border-red-300/40 dark:text-red-300"
                        >
                            {pending ? (
                                <>
                                    <span
                                        aria-hidden="true"
                                        className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current"
                                    />
                                    در حال حذف
                                </>
                            ) : (
                                "بله، حذف شود"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
