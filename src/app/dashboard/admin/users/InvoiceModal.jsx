// app/dashboard/admin/users/InvoiceModal.jsx
"use client";

import { estedad } from "@/app/_fonts/fonts";
import SpinnerMini from "@/app/components/SpinnerMini";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/app/components/toast";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    FaPlus,
    FaSave,
    FaTimes,
    FaTrashAlt,
    FaExclamationTriangle,
} from "react-icons/fa";

const commonDescriptions = [
    "طرح یک نقره‌ای",
    "طرح دو طلایی",
    "طرح سه ویژه",
    "قطعه: موتور درب",
    "قطعه: تابلو فرمان",
    "سرویس دوره‌ای",
];

// ---------- helpers ----------
const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

function todayFa() {
    const parts = new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
    const year = get("year");
    const month = get("month").padStart(2, "0");
    const day = get("day").padStart(2, "0");
    return toFaDigits(`${year}/${month}/${day}`);
}

function nowFa() {
    const parts = new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
    const hour = get("hour").padStart(2, "0");
    const minute = get("minute").padStart(2, "0");
    return toFaDigits(`${hour}:${minute}`);
}

const num = (v) => Number(v) || 0;

// ---------- component ----------
export default function InvoiceModal({ user, open, onClose }) {
    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [rows, setRows] = useState([
        { description: "", price: "", discount: "" },
    ]);
    const overlayRef = useRef(null);

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();

    // بررسی دقیق وضعیت فعال بودن کاربر
    const isUserActive = user?.is_active === true;

    useEffect(() => {
        if (open) {
            setMounted(true);
            requestAnimationFrame(() =>
                requestAnimationFrame(() => setVisible(true)),
            );
        } else {
            setVisible(false);
            const t = setTimeout(() => setMounted(false), 200);
            return () => clearTimeout(t);
        }
    }, [open]);

    // 👈 ریست کردن فرم هر بار که مدال باز می‌شود
    useEffect(() => {
        if (open) {
            setRows([{ description: "", price: "", discount: "" }]);
            setError(null);
            setSaving(false);
        }
    }, [open]);

    useEffect(() => {
        if (!mounted) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !saving) onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [mounted, saving, onClose]);

    useEffect(() => {
        if (!mounted) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [mounted]);

    const onOverlayClick = useCallback(
        (e) => {
            if (e.target === overlayRef.current && !saving) onClose();
        },
        [saving, onClose],
    );

    function updateRow(i, field, value) {
        setRows((prev) =>
            prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)),
        );
    }
    function addRow() {
        setRows((prev) => [
            ...prev,
            { description: "", price: "", discount: "" },
        ]);
    }
    function removeRow(i) {
        setRows((prev) => prev.filter((_, idx) => idx !== i));
    }

    const totalDiscount = rows.reduce((s, r) => s + num(r.discount), 0);
    const grandTotal = rows.reduce(
        (s, r) => s + num(r.price) - num(r.discount),
        0,
    );

    async function handleSave() {
        if (!isUserActive) {
            toast.error("امکان صدور فاکتور برای کاربر غیرفعال وجود ندارد.");
            return;
        }

        setError(null);

        const cleaned = rows
            .filter((r) => r.description.trim() !== "")
            .map((r) => ({
                description: r.description.trim(),
                price: num(r.price),
                discount: num(r.discount),
                finalPrice: num(r.price) - num(r.discount),
            }));

        if (cleaned.length === 0) {
            setError("حداقل یک ردیف با شرح وارد کن.");
            toast.error("حداقل یک ردیف با شرح وارد کنید.");
            return;
        }

        const issuedDate = todayFa();
        const issuedTime = nowFa();

        setSaving(true);
        try {
            const supabase = createClient();

            const {
                data: { user: authUser },
                error: authError,
            } = await supabase.auth.getUser();

            if (authError || !authUser) {
                setError("سشن شما معتبر نیست. لطفاً دوباره وارد شوید.");
                toast.error("سشن شما معتبر نیست. دوباره وارد شوید.");
                return;
            }

            const { data, error: rpcError } = await supabase.rpc(
                "create_invoice_with_items",
                {
                    p_user_id: user.id,
                    p_issued_date: issuedDate,
                    p_issued_time: issuedTime,
                    p_total_discount: totalDiscount,
                    p_grand_total: grandTotal,
                    p_items: cleaned,
                },
            );

            if (rpcError) {
                if (rpcError.message?.includes("غیرفعال")) {
                    toast.error(
                        "امکان صدور فاکتور برای کاربر غیرفعال وجود ندارد.",
                    );
                    setError(
                        "این کاربر غیرفعال است و نمی‌توان برای او فاکتور صادر کرد.",
                    );
                } else {
                    setError(rpcError.message);
                    toast.error("ثبت فاکتور انجام نشد. دوباره تلاش کنید.");
                }
                return;
            }

            toast.success(
                `فاکتور ${issuedDate} — ${issuedTime} با موفقیت ثبت شد.`,
            );

            onClose();
        } catch (err) {
            setError("خطای غیرمنتظره رخ داد.");
            toast.error("ثبت فاکتور انجام نشد. دوباره تلاش کنید.");
        } finally {
            setSaving(false);
        }
    }

    if (!mounted) return null;

    return createPortal(
        <div
            ref={overlayRef}
            onMouseDown={onOverlayClick}
            dir="rtl"
            className={`fixed inset-0 z-[120] flex items-center justify-center bg-night-950/50 p-4 backdrop-blur-sm transition-opacity duration-200 ${
                visible ? "opacity-100" : "opacity-0"
            }`}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={`صدور فاکتور برای ${fullName}`}
                className={`${
                    estedad.className
                } flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-night-700/10 bg-white shadow-2xl transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none dark:border-cream-50/10 dark:bg-night-800 ${
                    visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
                }`}
            >
                {/* هدر */}
                <div className="flex items-center justify-between border-b border-night-700/10 px-5 py-3 dark:border-cream-50/10">
                    <div>
                        <h2 className="text-base font-semibold text-night-900 dark:text-cream-50">
                            صدور فاکتور
                        </h2>
                        <p className="mt-0.5 text-xs text-night-700/60 dark:text-cream-50/60">
                            برای {fullName || "کاربر"}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="بستن"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-night-700/60 transition hover:bg-night-700/5 hover:text-night-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50"
                    >
                        <FaTimes className="h-4 w-4" />
                    </button>
                </div>

                {/* بدنه */}
                <div className="overflow-y-auto px-5 py-4">
                    {/* نوار هشدار زرد رنگ برای کاربر غیرفعال */}
                    {!isUserActive && (
                        <div className="mb-4 flex items-center gap-2 rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-200">
                            <FaExclamationTriangle className="h-5 w-5 shrink-0 text-yellow-500" />
                            <p>
                                این کاربر در حال حاضر غیرفعال است. امکان ثبت
                                فاکتور جدید برای وی وجود ندارد.
                            </p>
                        </div>
                    )}

                    <div className="mb-4 grid grid-cols-1 gap-2 text-sm text-night-800 dark:text-cream-50 sm:grid-cols-2">
                        <p>
                            <span className="text-night-700/60 dark:text-cream-50/60">
                                مشتری:
                            </span>{" "}
                            {fullName || "—"}
                        </p>
                        <p>
                            <span className="text-night-700/60 dark:text-cream-50/60">
                                تلفن:
                            </span>{" "}
                            {user?.phone ? toFaDigits(user.phone) : "—"}
                        </p>
                    </div>

                    <p className="mb-4 text-xs text-night-700/60 dark:text-cream-50/60">
                        تاریخ و ساعت هنگام ذخیره و پرینت ثبت می‌شود.
                    </p>

                    <div className="space-y-2">
                        <div className="grid grid-cols-12 gap-2 text-xs font-medium text-night-700/60 dark:text-cream-50/60">
                            <span className="col-span-6">شرح</span>
                            <span className="col-span-2">قیمت (ریال)</span>
                            <span className="col-span-2">تخفیف (ریال)</span>
                            <span className="col-span-2">نهایی (ریال)</span>
                        </div>

                        {rows.map((row, i) => {
                            const final = num(row.price) - num(row.discount);
                            return (
                                <div
                                    key={i}
                                    className="grid grid-cols-12 items-center gap-2"
                                >
                                    <input
                                        list="invoice-desc-options"
                                        value={row.description}
                                        onChange={(e) =>
                                            updateRow(
                                                i,
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="مثلا: طرح یک نقره‌ای"
                                        className="col-span-6 rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                    />
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        value={row.price}
                                        onChange={(e) =>
                                            updateRow(
                                                i,
                                                "price",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="۰"
                                        className="col-span-2 rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                    />
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        value={row.discount}
                                        onChange={(e) =>
                                            updateRow(
                                                i,
                                                "discount",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="۰"
                                        className="col-span-2 rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                    />
                                    <div className="col-span-2 flex items-center justify-between gap-1">
                                        <span className="truncate text-sm text-night-800 dark:text-cream-50">
                                            {toFaDigits(
                                                final.toLocaleString("en-US"),
                                            )}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeRow(i)}
                                            disabled={rows.length === 1}
                                            aria-label="حذف ردیف"
                                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-40 dark:hover:bg-red-500/10"
                                        >
                                            <FaTrashAlt className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        <datalist id="invoice-desc-options">
                            {commonDescriptions.map((d) => (
                                <option
                                    key={d}
                                    value={d}
                                />
                            ))}
                        </datalist>

                        <button
                            type="button"
                            onClick={addRow}
                            className="mt-1 inline-flex items-center gap-2 rounded-xl bg-night-700/5 px-3 py-2 text-xs font-medium text-night-800 transition hover:bg-night-700/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15"
                        >
                            <FaPlus className="h-3 w-3" />
                            افزودن ردیف
                        </button>
                    </div>

                    <div className="mt-4 space-y-1 rounded-xl bg-night-700/5 px-4 py-3 text-sm text-night-800 dark:bg-cream-50/10 dark:text-cream-50">
                        <div className="flex justify-between">
                            <span>جمع تخفیف</span>
                            <span>
                                {toFaDigits(
                                    totalDiscount.toLocaleString("en-US"),
                                )}
                            </span>
                        </div>
                        <div className="flex justify-between font-semibold">
                            <span>مبلغ قابل پرداخت</span>
                            <span>
                                {toFaDigits(grandTotal.toLocaleString("en-US"))}
                            </span>
                        </div>
                    </div>

                    {error && (
                        <p className="mt-3 break-words text-xs text-red-500">
                            {error}
                        </p>
                    )}
                </div>

                {/* فوتر */}
                <div className="flex items-center justify-end gap-2 border-t border-night-700/10 px-5 py-3 dark:border-cream-50/10">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-xl bg-night-700/5 px-4 py-2 text-sm font-medium text-night-800 transition hover:bg-night-700/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15 hover:cursor-pointer"
                    >
                        انصراف
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || !isUserActive}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-night-800 hover:cursor-pointer ${
                            !isUserActive
                                ? "cursor-not-allowed bg-blue-400 opacity-60"
                                : "bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500"
                        }`}
                    >
                        {saving ? (
                            <SpinnerMini />
                        ) : (
                            <FaSave className="h-3.5 w-3.5" />
                        )}
                        ثبت فاکتور
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
