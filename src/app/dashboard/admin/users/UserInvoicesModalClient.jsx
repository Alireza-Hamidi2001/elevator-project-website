// app/dashboard/admin/users/UserInvoicesModalClient.jsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
    FaCheckCircle,
    FaChevronDown,
    FaFileInvoice,
    FaRegCircle,
    FaUser,
} from "react-icons/fa";
import { LuX, LuTrash2 } from "react-icons/lu";
import SpinnerMini from "@/app/components/SpinnerMini";
import { estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/client";
import { almarai } from "@/app/_fonts/fonts";

import { printInvoice } from "@/lib/printInvoice";
import { toast } from "@/app/components/toast";
import InvoiceRowActionsMenu from "./InvoiceRowActionsMenu";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export default function UserInvoicesModalClient({
    user,
    open,
    onClose,
    initialInvoices = [],
}) {
    // داده‌ها
    const [invoices, setInvoices] = useState(initialInvoices);
    const [error, setError] = useState(null);
    const [isFetching, setIsFetching] = useState(false);

    // مدال تأیید حذف
    const [confirmInvoice, setConfirmInvoice] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();

    // ✅ loading مشتق‌شده از state و props — بدون useState و بدون setState همگام
    const hasInitialData = initialInvoices.length > 0;
    const loading = isFetching && !hasInitialData && invoices.length === 0;

    // قفل اسکرول + بستن با Esc
    useEffect(() => {
        if (!open) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKey(e) {
            if (e.key !== "Escape") return;
            if (deleting) return;
            if (confirmInvoice) {
                setConfirmInvoice(null);
                setDeleteError(null);
            } else {
                onClose();
            }
        }
        document.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = prev;
            document.removeEventListener("keydown", onKey);
        };
    }, [open, deleting, confirmInvoice, onClose]);

    // فچ داده — فقط setState در callbackهای async
    useEffect(() => {
        if (!open || !user?.id) return;

        // داده اولیه از سرور داریم → نیازی به فچ نیست
        if (initialInvoices.length > 0) return;

        let cancelled = false;

        async function load() {
            setIsFetching(true);
            setError(null);
            try {
                const supabase = createClient();
                const { data, error: err } = await supabase
                    .from("invoices")
                    .select(
                        `
                        id,
                        issued_date,
                        issued_time,
                        total_discount,
                        grand_total,
                        created_at,
                        invoice_items ( id, description, price, discount, final_price ),
                        payments ( id, amount, payment_date, method, note )
                    `,
                    )
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false });

                if (cancelled) return;
                if (err) {
                    setError(err.message);
                    toast.error("خطا در دریافت فاکتورها.");
                    return;
                }
                setInvoices(data ?? []);
            } catch {
                if (!cancelled) {
                    setError("خطایی در دریافت اطلاعات رخ داد.");
                    toast.error("خطا در دریافت فاکتورها.");
                }
            } finally {
                if (!cancelled) setIsFetching(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [open, user?.id, initialInvoices.length]);

    function handlePrint(inv) {
        printInvoice(inv, user);
    }

    async function handleConfirmDelete() {
        if (!confirmInvoice) return;
        setDeleting(true);
        setDeleteError(null);

        try {
            const supabase = createClient();
            const { error: err } = await supabase
                .from("invoices")
                .delete()
                .eq("id", confirmInvoice.id);

            if (err) {
                setDeleteError(err.message);
                toast.error("حذف فاکتور انجام نشد. دوباره تلاش کنید.");
                return;
            }

            setInvoices((prev) =>
                prev.filter((i) => i.id !== confirmInvoice.id),
            );

            toast.success(
                `فاکتور ${confirmInvoice.issued_date} — ${confirmInvoice.issued_time} با موفقیت حذف شد.`,
            );

            setConfirmInvoice(null);
        } catch {
            setDeleteError("خطایی در حذف رخ داد. دوباره تلاش کن.");
            toast.error("حذف فاکتور انجام نشد. دوباره تلاش کنید.");
        } finally {
            setDeleting(false);
        }
    }

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            dir="rtl"
        >
            {/* بک‌دراپ */}
            <div
                onClick={() => onClose()}
                className="absolute inset-0 bg-night-950/40 backdrop-blur-md animate-[fadeIn_200ms_ease-out] dark:bg-night-950/70"
            />

            {/* کارت مدال */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-invoices-title"
                className={`${estedad.className} relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-amber-800/30 bg-cream-50 shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] dark:border-night-700 dark:bg-night-800`}
            >
                {/* دکمه بستن */}
                <button
                    onClick={onClose}
                    className="absolute left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 text-night-700/70 transition hover:bg-amber-800/25 dark:border-night-700 dark:bg-night-700 dark:text-cream-50/70 dark:hover:bg-night-700/70"
                    aria-label="بستن"
                >
                    <LuX className="h-4 w-4" />
                </button>

                {/* هدر */}
                <div className="flex items-center gap-3 border-b border-cream-300 bg-amber-800/10 px-4 pb-4 pt-5 sm:px-6 dark:border-night-700 dark:bg-night-900/30">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700 sm:h-12 sm:w-12 border border-sky-600/50 dark:bg-sky-500/20 dark:text-sky-300">
                        <FaFileInvoice className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 pl-10">
                        <h2
                            id="user-invoices-title"
                            className={`${almarai.className} text-xl font-bold text-night-900 sm:text-2xl dark:text-cream-50`}
                        >
                            فاکتورهای کاربر
                        </h2>
                        <p className="mt-0.5 flex items-center gap-2 text-sm text-night-700/70 dark:text-cream-50/60">
                            <FaUser className="shrink-0" />
                            <span className="truncate">
                                {fullName || "کاربر"}
                            </span>
                        </p>
                    </div>
                </div>

                {/* بدنه */}
                <div className="overflow-y-auto px-4 py-5 sm:px-6">
                    {loading && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-night-700/70 dark:text-cream-50/70">
                            <SpinnerMini />
                            <p className="text-sm">در حال دریافت اطلاعات...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <p className="py-8 text-center text-sm text-red-500">
                            {error}
                        </p>
                    )}

                    {!loading && !error && invoices.length === 0 && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-night-700/60 dark:text-cream-50/60">
                            <FaFileInvoice className="h-8 w-8 opacity-40" />
                            <p className="text-sm">
                                هنوز فاکتوری ثبت نشده است.
                            </p>
                        </div>
                    )}

                    {!loading && !error && invoices.length > 0 && (
                        <div className="space-y-3">
                            {invoices.map((inv) => {
                                const paid = (inv.payments || []).reduce(
                                    (s, p) => s + Number(p.amount || 0),
                                    0,
                                );
                                const remaining =
                                    Number(inv.grand_total) - paid;

                                return (
                                    <details
                                        key={inv.id}
                                        className="group rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-cream-50/10 dark:bg-night-700/50"
                                    >
                                        {/* ───── هدر فاکتور ───── */}
                                        <summary className="relative grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3 text-night-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/60 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 dark:text-cream-50 [&::-webkit-details-marker]:hidden">
                                            {/* نوار رنگی وضعیت */}
                                            <span
                                                aria-hidden="true"
                                                className={`absolute inset-y-0 start-0 w-0.5 ${
                                                    remaining > 0
                                                        ? "bg-rose-500/80 border border-rose-600"
                                                        : "bg-emerald-600/80 border border-emerald-600"
                                                }`}
                                            />

                                            {/* آیکون */}
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700 border border-sky-700/50 dark:bg-sky-500/20 dark:text-sky-300">
                                                <FaFileInvoice className="h-4 w-4" />
                                            </span>

                                            {/* تاریخ و ساعت */}
                                            <span className="min-w-0 truncate text-sm">
                                                {inv.issued_date} <br />
                                                {inv.issued_time}
                                            </span>

                                            {/* وضعیت + منو (در موبایل می‌رود ردیف دوم) */}
                                            <span className="order-last col-span-3 flex items-center justify-between gap-3 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-4 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                                {remaining > 0 ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-600/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 rounded-sm">
                                                        <FaRegCircle className="text-xs" />
                                                        مانده:{" "}
                                                        {toFaDigits(
                                                            Number(
                                                                remaining,
                                                            ).toLocaleString(
                                                                "en-US",
                                                            ),
                                                        )}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300 rounded-sm">
                                                        <FaCheckCircle className="text-xs" />
                                                        تسویه شده
                                                    </span>
                                                )}

                                                <InvoiceRowActionsMenu
                                                    onPrint={() =>
                                                        handlePrint(inv)
                                                    }
                                                    onDelete={() => {
                                                        setConfirmInvoice(inv);
                                                        setDeleteError(null);
                                                    }}
                                                />
                                            </span>

                                            {/* فلش */}
                                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 text-night-700/70 dark:border-night-700 dark:bg-night-700 dark:text-cream-50/70">
                                                <FaChevronDown className="text-xs transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
                                            </span>
                                        </summary>

                                        {/* ───── بخش بازشونده ───── */}
                                        <div className="border-t border-cream-300 dark:border-night-700">
                                            <div className="overflow-x-auto bg-amber-800/10 px-3 py-3 sm:px-4 dark:bg-night-900/50">
                                                <table className="w-full border-collapse text-xs">
                                                    <thead>
                                                        <tr className="bg-amber-800/15 text-night-700/80 dark:bg-night-700 dark:text-cream-50/70">
                                                            <th className="border border-amber-800/20 p-2 text-right dark:border-night-700">
                                                                شرح
                                                            </th>
                                                            <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                                قیمت (ریال)
                                                            </th>
                                                            <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                                تخفیف (ریال)
                                                            </th>
                                                            <th className="border border-amber-800/20 p-2 dark:border-night-700">
                                                                نهایی (ریال)
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(
                                                            inv.invoice_items ??
                                                            []
                                                        ).map((it) => (
                                                            <tr
                                                                key={it.id}
                                                                className="text-night-800 dark:text-cream-50"
                                                            >
                                                                <td className="border border-amber-800/20 p-2 text-right dark:border-night-700">
                                                                    {
                                                                        it.description
                                                                    }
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
                                    </details>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* مدال تأیید حذف */}
            {confirmInvoice && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center p-4"
                    dir="rtl"
                >
                    <div
                        onClick={() => !deleting && setConfirmInvoice(null)}
                        className="absolute inset-0 bg-night-950/40 backdrop-blur-md animate-[fadeIn_200ms_ease-out] dark:bg-night-950/70"
                    />

                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-invoice-title"
                        className={`${estedad.className} relative w-full max-w-sm rounded-sm border border-amber-800/30 bg-cream-50 p-6 shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] dark:border-night-700 dark:bg-night-800`}
                    >
                        <button
                            onClick={() => !deleting && setConfirmInvoice(null)}
                            disabled={deleting}
                            className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 text-night-700/70 transition hover:bg-amber-800/25 disabled:opacity-40 dark:border-night-700 dark:bg-night-700 dark:text-cream-50/70 dark:hover:bg-night-700/70"
                            aria-label="بستن"
                        >
                            <LuX className="h-4 w-4" />
                        </button>

                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-rose-600/40 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-500/15">
                            <LuTrash2 className="h-6 w-6 text-rose-700 dark:text-rose-300" />
                        </div>

                        <h2
                            id="delete-invoice-title"
                            className="text-center text-lg font-bold text-night-900 dark:text-cream-50"
                        >
                            حذف فاکتور
                        </h2>
                        <p className="mt-2 text-center text-sm leading-6 text-night-700/70 dark:text-cream-50/60">
                            فاکتور تاریخ{" "}
                            <span className="font-medium text-night-900 dark:text-cream-50">
                                {confirmInvoice.issued_date} —{" "}
                                {confirmInvoice.issued_time}
                            </span>{" "}
                            برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.
                        </p>

                        {deleteError && (
                            <p className="mt-3 text-center text-xs text-red-500">
                                {deleteError}
                            </p>
                        )}

                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button
                                onClick={() => {
                                    setConfirmInvoice(null);
                                    setDeleteError(null);
                                }}
                                disabled={deleting}
                                className="w-full rounded-sm border border-amber-800/30 bg-amber-800/10 py-2.5 text-sm font-medium text-night-700 transition hover:bg-amber-800/20 disabled:opacity-50 dark:border-night-700 dark:bg-night-800 dark:text-cream-50 dark:hover:bg-night-700"
                            >
                                انصراف
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="flex w-full items-center justify-center gap-2 rounded-sm border border-rose-600/40 bg-rose-500/10 py-2.5 text-sm font-medium text-rose-700 transition hover:cursor-pointer hover:bg-rose-500/20 disabled:bg-rose-500/5 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                            >
                                {deleting ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-rose-600/30 border-t-rose-700 dark:border-rose-300/30 dark:border-t-rose-300" />
                                        در حال حذف
                                    </>
                                ) : (
                                    "بله، حذف شود"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>,
        document.body,
    );
}
