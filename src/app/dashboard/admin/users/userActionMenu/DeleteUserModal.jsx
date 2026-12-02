// app/dashboard/admin/users/DeleteUserModal.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuTrash2, LuX } from "react-icons/lu";
import { FaCheck, FaExclamationTriangle } from "react-icons/fa";
import { almarai, estedad } from "@/app/_fonts/fonts";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

// یکسان‌سازی حروف عربی/فارسی و فاصله‌ها تا تفاوت کیبورد باعث عدم تطابق نشود
function normalize(str) {
    return (str ?? "")
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/\u200c/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export default function DeleteUserModal({
    open,
    onClose,
    user,
    pending,
    onDelete,
    error,
}) {
    const inputRef = useRef(null);
    const [value, setValue] = useState("");

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();
    const requiredText = fullName || "حذف";
    const isConfirmed = normalize(value) === normalize(requiredText);

    // ریست ورودی هر بار که مدال باز می‌شود
    useEffect(() => {
        if (open) setValue("");
    }, [open]);

    // قفل اسکرول + بستن با Esc + فوکوس روی ورودی
    useEffect(() => {
        if (!open) return;

        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKey(e) {
            if (e.key === "Escape" && !pending) onClose();
        }
        document.addEventListener("keydown", onKey);

        const focusTimer = setTimeout(
            () => inputRef.current?.focus({ preventScroll: true }),
            80,
        );

        return () => {
            clearTimeout(focusTimer);
            document.body.style.overflow = prev;
            document.removeEventListener("keydown", onKey);
        };
    }, [open, pending, onClose]);

    if (!open) return null;

    function handleSubmit(e) {
        e.preventDefault();
        if (isConfirmed && !pending) onDelete();
    }

    return createPortal(
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            dir="rtl"
        >
            {/* بک‌دراپ */}
            <div
                onClick={() => !pending && onClose()}
                className="absolute inset-0 animate-[fadeIn_200ms_ease-out] bg-night-950/50 backdrop-blur-md dark:bg-night-950/70"
            />

            {/* کارت مودال */}
            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-user-title"
                aria-describedby="delete-user-desc"
                className={`${estedad.className} relative max-h-[92dvh] w-full max-w-lg animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] overflow-y-auto rounded-xl border border-amber-800/30 bg-white shadow-2xl shadow-night-950/25 dark:border-night-700 dark:bg-night-900 dark:shadow-black/60`}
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
                        id="delete-user-title"
                        className={`${almarai.className} mt-5 text-center text-xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        حذف کاربر
                    </h2>
                    <p
                        id="delete-user-desc"
                        className="mt-2 text-center text-sm leading-6 text-night-700/70 dark:text-cream-50/60"
                    >
                        شما در حال حذف این کاربر هستید. این کار قابل بازگشت
                        نیست.
                    </p>

                    {/* هشدار */}
                    <div
                        className={`mt-4 flex items-start gap-2.5 rounded-xl ${BOX} px-3.5 py-3`}
                    >
                        <FaExclamationTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                            aria-hidden="true"
                        />
                        <p className="text-xs leading-5 text-night-700/70 dark:text-cream-50/60">
                            با حذف این کاربر، دسترسی او به پنل از بین می‌رود.
                        </p>
                    </div>

                    {/* تأیید با تایپ نام */}
                    <div className="mt-5">
                        <label
                            htmlFor="delete-user-confirm"
                            className="block text-center text-xs leading-6 text-night-700/70 dark:text-cream-50/60"
                        >
                            برای تأیید، عبارت زیر را دقیقاً وارد کنید:
                        </label>

                        <div
                            className={`mt-2 select-all rounded-xl bg-red-400/20 border border-red-600/40 dark:border-red-400/40  px-3 py-2 text-center text-sm font-bold text-red-600 dark:text-red-400 `}
                        >
                            {requiredText}
                        </div>

                        <div className="relative mt-3">
                            <input
                                ref={inputRef}
                                id="delete-user-confirm"
                                type="text"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                disabled={pending}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="نام کاربر را بنویسید"
                                aria-invalid={value !== "" && !isConfirmed}
                                className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-night-900 outline-none transition placeholder:text-night-700/40 disabled:opacity-60 dark:bg-night-900 dark:text-cream-50 dark:placeholder:text-cream-50/30 ${
                                    isConfirmed
                                        ? "border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/30"
                                        : "border-amber-800/30 focus:border-amber-800/60 focus:ring-2 focus:ring-amber-800/15 dark:border-night-700 dark:focus:border-amber-400/40 dark:focus:ring-amber-400/15"
                                }`}
                            />
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500 text-white transition-all duration-300 ${
                                    isConfirmed
                                        ? "scale-100 opacity-100"
                                        : "scale-50 opacity-0"
                                }`}
                            >
                                <FaCheck className="h-2.5 w-2.5" />
                            </span>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="mt-2 text-center text-xs text-red-500"
                            >
                                {error}
                            </p>
                        )}
                    </div>

                    {/* جداکننده */}
                    <div className="my-5 h-px bg-linear-to-l from-transparent via-night-700/10 to-transparent dark:via-cream-50/10" />

                    {/* دکمه‌ها */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={pending}
                            className={`w-full cursor-pointer rounded-sm ${BOX} py-2.5 text-sm font-medium text-night-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-800/60 hover:shadow-lg hover:shadow-amber-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:text-cream-50 dark:hover:border-amber-400/40 dark:hover:shadow-black/40`}
                        >
                            انصراف
                        </button>
                        <button
                            type="submit"
                            disabled={!isConfirmed || pending}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-red-300/30 bg-red-800/15 py-2.5 text-sm font-medium text-red-600 transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-800/25 hover:shadow-lg hover:shadow-red-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-red-800/15 disabled:hover:shadow-none dark:border-red-300/40 dark:text-red-300"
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
                                "حذف نهایی"
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>,
        document.body,
    );
}
