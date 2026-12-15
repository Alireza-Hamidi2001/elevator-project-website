// app/dashboard/contracts/DeleteContractModal.jsx
"use client";

import { useState, useTransition, useEffect } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { FaTrashAlt, FaExclamationTriangle } from "react-icons/fa";
import { deleteContract } from "../dashboard/contracts/actions";
import { toast } from "@/app/components/toast";
import SpinnerMini from "@/app/components/SpinnerMini";
import { useRouter } from "next/navigation";
import { almarai } from "@/app/_fonts/fonts";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

export default function DeleteContractModal({ contract, open, onClose }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!open) setError(null);
    }, [open]);

    if (!open || !contract) return null;

    const handleDelete = () => {
        setError(null);
        startTransition(async () => {
            const res = await deleteContract(contract.id);
            if (!res.ok) {
                setError(res.error || "خطا در حذف قرارداد.");
                return;
            }
            toast.success("قرارداد با موفقیت حذف شد.");
            onClose();
            router.refresh();
        });
    };

    const customerName =
        `${contract.profiles?.first_name ?? ""} ${
            contract.profiles?.last_name ?? ""
        }`.trim() || "کاربر نامشخص";

    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            dir="rtl"
        >
            <div
                onClick={onClose}
                className="absolute inset-0 bg-night-950/40 backdrop-blur-md"
            />

            <div className="relative w-full max-w-lg bg-white dark:bg-night-800 rounded-2xl shadow-xl border-b border-night-700/30 p-4 dark:border-cream-50/10 animate-[popIn_200ms_ease-out]">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="بستن"
                    className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-cream-50/70 dark:hover:text-red-400`}
                >
                    <LuX className="h-4 w-4" />
                </button>

                <h2
                    className={`${almarai.className} border-b border-night-700/10 pb-5 dark:border-cream-50/10 text-2xl font-semibold text-night-900 dark:text-cream-50`}
                >
                    حذف قرارداد
                </h2>

                {/* هشدار */}
                <div className="mb-4 mt-4 p-3 rounded-lg border border-rose-600/30 bg-rose-500/10 text-sm text-rose-700 dark:text-rose-300">
                    <p className="flex items-center gap-2 font-medium">
                        <FaExclamationTriangle className="h-4 w-4" />
                        هشدار
                    </p>
                    <p className="mt-1 text-xs leading-6">
                        این عملیات قابل بازگشت نیست. با حذف قرارداد، تمام
                        پیش‌فاکتورها و تجهیزات مربوط به آن هم حذف می‌شوند.
                    </p>
                </div>

                {/* اطلاعات قرارداد */}
                <div className="mb-4 p-3 bg-amber-800/5 dark:bg-night-900 rounded-lg text-sm text-night-700/70 dark:text-cream-50/60 border border-amber-800/30 dark:border-night-700">
                    <p className="font-medium text-night-900 dark:text-cream-50 mb-1">
                        &bull; قرارداد شماره{" "}
                        {contract.contract_number
                            ? Number(contract.contract_number).toLocaleString(
                                  "fa-IR",
                              )
                            : "—"}
                    </p>
                    <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                        کاربر: {customerName}
                    </p>
                </div>

                {error && (
                    <p className="mb-3 rounded-lg border border-rose-600/30 bg-rose-600/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                        {error}
                    </p>
                )}

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={pending}
                        className="flex-1 px-4 py-2 rounded-sm text-sm font-medium text-night-700 border border-night-700/20 bg-night-700/5 hover:bg-night-700/10 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 dark:text-cream-50 dark:border-cream-50/20 dark:bg-cream-50/5 dark:hover:bg-cream-50/10"
                    >
                        انصراف
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={pending}
                        className={`flex-1 px-4 py-2 rounded-sm text-sm font-medium text-rose-500 border border-rose-600/30 bg-rose-600/15 shadow-sm transition-all duration-200 ${
                            pending
                                ? "grayscale cursor-not-allowed"
                                : "hover:-translate-y-0.5"
                        }`}
                    >
                        {pending ? (
                            <span className="flex items-center justify-center gap-2">
                                <SpinnerMini />
                                در حال حذف
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-1.5">
                                <FaTrashAlt className="h-3 w-3" />
                                حذف قرارداد
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
