// app/dashboard/admin/users/UserInvoicesModal.jsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaFileInvoice, FaPrint, FaTrashAlt } from "react-icons/fa";
import { LuX, LuTrash2 } from "react-icons/lu";
import SpinnerMini from "@/app/components/SpinnerMini";
import { estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/client";
import { printInvoice } from "@/lib/printInvoice";
import { toast } from "@/app/components/toast";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export default function UserInvoicesModal({ user, open, onClose }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [invoices, setInvoices] = useState([]);

    // مدال تأیید حذف
    const [confirmInvoice, setConfirmInvoice] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();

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

    // گرفتن داده‌ها (بدون fetchedRef تا هر بار مدال باز شود، دیتای جدید بیاید)
    useEffect(() => {
        if (!open || !user?.id) return;

        let cancelled = false;

        async function load() {
            setLoading(true);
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
                if (!cancelled) setLoading(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [open, user?.id]);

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
                className={`${estedad.className} relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-night-700/10 bg-white shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] dark:border-cream-50/10 dark:bg-night-800`}
            >
                {/* دکمه بستن */}
                <button
                    onClick={onClose}
                    className="absolute left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-night-700/60 transition hover:bg-night-700/5 dark:text-cream-50/60 dark:hover:bg-cream-50/10"
                    aria-label="بستن"
                >
                    <LuX className="h-4 w-4" />
                </button>

                {/* هدر */}
                <div className="border-b border-night-700/10 px-6 pb-4 pt-6 dark:border-cream-50/10">
                    <h2
                        id="user-invoices-title"
                        className="text-lg font-bold text-night-900 dark:text-cream-50"
                    >
                        فاکتورهای کاربر
                    </h2>
                    <p className="mt-1 text-sm text-night-700/70 dark:text-cream-50/60">
                        {fullName || "کاربر"}
                    </p>
                </div>

                {/* بدنه */}
                <div className="overflow-y-auto px-6 py-5">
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
                                        className="rounded-xl border border-night-700/10 bg-night-700 p-3 open:bg-night-700/50 dark:border-cream-50/10 dark:bg-cream-50/5"
                                    >
                                        <summary className="flex cursor-pointer items-center justify-between gap-2 text-sm text-night-800 dark:text-cream-50">
                                            <span className="flex items-center gap-2">
                                                <FaFileInvoice className="h-4 w-4 opacity-70" />
                                                <span>
                                                    {inv.issued_date} —{" "}
                                                    {inv.issued_time}
                                                </span>
                                            </span>

                                            <span className="flex items-center gap-2">
                                                {remaining > 0 ? (
                                                    <span className="rounded-lg bg-yellow-100 px-2 py-1 text-sm text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300">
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
                                                    <span className="rounded-lg bg-emerald-100 px-2 py-1 text-[10px] text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                                                        تسویه شده
                                                    </span>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handlePrint(inv);
                                                    }}
                                                    aria-label="پرینت فاکتور"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 hover:cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                                >
                                                    <FaPrint className="h-3 w-3" />
                                                    پرینت
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setConfirmInvoice(inv);
                                                        setDeleteError(null);
                                                    }}
                                                    aria-label="حذف فاکتور"
                                                    className="inline-flex hover:cursor-pointer items-center gap-1 rounded-lg bg-red-500 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                                >
                                                    <FaTrashAlt className="h-3 w-3" />
                                                    حذف
                                                </button>
                                            </span>
                                        </summary>

                                        <div className="mt-3 overflow-x-auto">
                                            <table className="w-full border-collapse text-xs">
                                                <thead>
                                                    <tr className="bg-night-700/5 text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                                                        <th className="border border-night-700/10 p-2 text-right dark:border-cream-50/10">
                                                            شرح
                                                        </th>
                                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                                            قیمت (ریال)
                                                        </th>
                                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                                            تخفیف (ریال)
                                                        </th>
                                                        <th className="border border-night-700/10 p-2 dark:border-cream-50/10">
                                                            نهایی (ریال)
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
                                                            <td className="border border-night-700/10 p-2 text-right dark:border-cream-50/10">
                                                                {it.description}
                                                            </td>
                                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
                                                                {toFaDigits(
                                                                    Number(
                                                                        it.price ??
                                                                            0,
                                                                    ).toLocaleString(
                                                                        "en-US",
                                                                    ),
                                                                )}
                                                            </td>
                                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
                                                                {toFaDigits(
                                                                    Number(
                                                                        it.discount ??
                                                                            0,
                                                                    ).toLocaleString(
                                                                        "en-US",
                                                                    ),
                                                                )}
                                                            </td>
                                                            <td className="border border-night-700/10 p-2 text-center dark:border-cream-50/10">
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
                        className={`${estedad.className} relative w-full max-w-sm rounded-2xl border border-night-700/10 bg-white p-6 shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] dark:border-cream-50/10 dark:bg-night-800`}
                    >
                        <button
                            onClick={() => !deleting && setConfirmInvoice(null)}
                            disabled={deleting}
                            className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-night-700/60 transition hover:bg-night-700/5 disabled:opacity-40 dark:text-cream-50/60 dark:hover:bg-cream-50/10"
                            aria-label="بستن"
                        >
                            <LuX className="h-4 w-4" />
                        </button>

                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/30">
                            <LuTrash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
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
                                className="w-full rounded-lg border border-night-700/15 py-2.5 text-sm font-medium text-night-700 transition hover:bg-night-700/5 disabled:opacity-50 dark:border-cream-50/15 dark:text-cream-50 dark:hover:bg-cream-50/5"
                            >
                                انصراف
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:bg-red-600/60"
                            >
                                {deleting ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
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
