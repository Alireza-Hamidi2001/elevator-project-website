// app/dashboard/admin/users/UserInvoicesModalClient.jsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaFileInvoice, FaUser } from "react-icons/fa";
import { LuX } from "react-icons/lu";
import { almarai, estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/client";
import { printInvoice } from "@/lib/printInvoice";
import { toast } from "@/app/components/toast";
import InvoiceCard from "./InvoiceCard";
import DeleteInvoiceModal from "./DeleteInvoiceModal";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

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

    // loading مشتق‌شده از state و props
    const hasInitialData = initialInvoices.length > 0;
    const loading = isFetching && !hasInitialData && invoices.length === 0;

    // قفل اسکرول + بستن با Esc (وقتی مدال حذف باز است، Esc را خودش مدیریت می‌کند)
    useEffect(() => {
        if (!open) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKey(e) {
            if (e.key !== "Escape") return;
            if (deleting || confirmInvoice) return;
            onClose();
        }
        document.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = prev;
            document.removeEventListener("keydown", onKey);
        };
    }, [open, deleting, confirmInvoice, onClose]);

    // فچ داده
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

    function closeDeleteModal() {
        setConfirmInvoice(null);
        setDeleteError(null);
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
                className="absolute inset-0 animate-[fadeIn_200ms_ease-out] bg-night-950/50 backdrop-blur-md dark:bg-night-950/70"
            />

            {/* کارت مدال */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-invoices-title"
                className={`${estedad.className} relative flex max-h-[90dvh] w-full max-w-3xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] flex-col overflow-hidden rounded-xl border border-amber-800/30 bg-white shadow-2xl shadow-night-950/25 dark:border-night-700 dark:bg-night-900 dark:shadow-black/60`}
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
                    onClick={onClose}
                    aria-label="بستن"
                    className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-cream-50/70 dark:hover:text-red-400`}
                >
                    <LuX
                        className="h-4 w-4"
                        aria-hidden="true"
                    />
                </button>

                {/* هدر */}
                <div className="relative flex items-center gap-4 px-6 pb-5 pt-6 sm:px-8">
                    <div className="relative shrink-0">
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-2xl bg-amber-500/20 blur-xl motion-safe:animate-pulse"
                        />
                        <div
                            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${BOX}`}
                        >
                            <FaFileInvoice
                                className="h-6 w-6 text-amber-600 dark:text-amber-400"
                                aria-hidden="true"
                            />
                        </div>
                    </div>

                    <div className="min-w-0 pl-10">
                        <h2
                            id="user-invoices-title"
                            className={`${almarai.className} text-xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            فاکتورهای کاربر
                        </h2>
                        <p className="mt-1 flex items-center gap-2 text-sm leading-6 text-night-700/70 dark:text-cream-50/60">
                            <FaUser
                                className="shrink-0"
                                aria-hidden="true"
                            />
                            <span className="truncate">
                                {fullName || "کاربر"}
                            </span>
                        </p>
                    </div>
                </div>

                <div className="mx-6 h-px bg-linear-to-l from-transparent via-night-700/10 to-transparent sm:mx-8 dark:via-cream-50/10" />

                {/* بدنه */}
                <div className="relative overflow-y-auto px-5 py-5 sm:px-6">
                    {loading && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-night-700/70 dark:text-cream-50/60">
                            <span
                                aria-hidden="true"
                                className="h-5 w-5 animate-spin rounded-full border-2 border-current/30 border-t-current"
                            />
                            <p className="text-sm">در حال دریافت اطلاعات...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <p
                            role="alert"
                            className="py-8 text-center text-sm text-red-500"
                        >
                            {error}
                        </p>
                    )}

                    {!loading && !error && invoices.length === 0 && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-night-700/70 dark:text-cream-50/60">
                            <FaFileInvoice
                                className="h-8 w-8 opacity-40"
                                aria-hidden="true"
                            />
                            <p className="text-sm">
                                هنوز فاکتوری ثبت نشده است.
                            </p>
                        </div>
                    )}

                    {!loading && !error && invoices.length > 0 && (
                        <div className="space-y-3">
                            {invoices.map((inv) => (
                                <InvoiceCard
                                    key={inv.id}
                                    invoice={inv}
                                    onPrint={() => printInvoice(inv, user)}
                                    onDelete={() => {
                                        setConfirmInvoice(inv);
                                        setDeleteError(null);
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* مدال تأیید حذف فاکتور */}
            <DeleteInvoiceModal
                invoice={confirmInvoice}
                onClose={closeDeleteModal}
                onConfirm={handleConfirmDelete}
                pending={deleting}
                error={deleteError}
            />
        </div>,
        document.body,
    );
}
