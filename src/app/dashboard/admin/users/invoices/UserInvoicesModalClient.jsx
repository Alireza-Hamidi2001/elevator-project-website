// app/dashboard/admin/users/UserInvoicesModalClient.jsx
"use client";

import { printInvoice } from "@/_lib/printInvoice";
import {
    deleteInvoiceClient,
    getInvoicesByUserClient,
} from "@/_lib/services/invoice-service.client";
import { almarai, estedad } from "@/app/_fonts/fonts";
import { toast } from "@/app/components/toast";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaFileInvoice } from "react-icons/fa";
import { LuX } from "react-icons/lu";
import DeleteInvoiceModal from "./DeleteInvoiceModal";
import InvoiceCard from "./InvoiceCard";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

export default function UserInvoicesModalClient({
    user,
    open,
    onClose,
    initialInvoices = [],
}) {
    const [invoices, setInvoices] = useState(initialInvoices);
    const [error, setError] = useState(null);
    const [isFetching, setIsFetching] = useState(false);

    const [confirmInvoice, setConfirmInvoice] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();

    const hasInitialData = initialInvoices.length > 0;
    const loading = isFetching && !hasInitialData && invoices.length === 0;

    // قفل اسکرول + Esc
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

    // فچ داده (کلاینت)
    useEffect(() => {
        if (!open || !user?.id) return;
        if (initialInvoices.length > 0) return;

        let cancelled = false;

        async function load() {
            setIsFetching(true);
            setError(null);
            try {
                const data = await getInvoicesByUserClient(user.id);
                if (cancelled) return;
                setInvoices(data);
            } catch (err) {
                if (!cancelled) {
                    console.error(err);
                    setError(err.message || "خطا در دریافت اطلاعات.");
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
            await deleteInvoiceClient(confirmInvoice.id);

            setInvoices((prev) =>
                prev.filter((i) => i.id !== confirmInvoice.id),
            );

            toast.success(
                `فاکتور ${confirmInvoice.issued_date} — ${confirmInvoice.issued_time} با موفقیت حذف شد.`,
            );

            setConfirmInvoice(null);
        } catch (err) {
            console.error(err);
            setDeleteError(err.message || "خطایی در حذف رخ داد.");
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

                <div className="relative flex items-center gap-4 px-6 pb-5 pt-6 sm:px-8">
                    <div className="relative shrink-0">
                        <div
                            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${BOX}`}
                        >
                            <FaFileInvoice
                                className="h-6 w-6 text-night-700/70 dark:text-cream-50/70"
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
                            <span className="truncate">
                                &bull; {fullName || "کاربر"}
                            </span>
                        </p>
                    </div>
                </div>

                <div className="mx-6 h-px bg-linear-to-l from-transparent via-night-700/10 to-transparent sm:mx-8 dark:via-cream-50/10" />

                <div className="relative overflow-y-auto px-5 py-5 sm:px-6">
                    {loading && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-night-700/70 dark:text-cream-50/60">
                            <span
                                aria-hidden="true"
                                className="h-5 w-5 animate-spin rounded-full border-2 border-current/30 border-t-current"
                            />
                            <p className="text-sm">
                                در حال دریافت فاکتورهای کاربر
                            </p>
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
