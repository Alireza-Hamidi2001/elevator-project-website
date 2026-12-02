// app/dashboard/admin/users/InvoiceModal.jsx
"use client";

import { estedad } from "@/app/_fonts/fonts";
import SpinnerMini from "@/app/components/SpinnerMini";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/app/components/toast";
import { useCallback, useEffect, useRef, useState } from "react";
import { almarai } from "@/app/_fonts/fonts";
import { createPortal } from "react-dom";
import {
    FaPlus,
    FaSave,
    FaTimes,
    FaTrashAlt,
    FaExclamationTriangle,
    FaUser,
} from "react-icons/fa";
import { IoIosWarning } from "react-icons/io";
import { LuX } from "react-icons/lu";
const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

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
const emptyRow = () => ({ description: "", price: "", discount: "" });

// ---------- wrapper: فقط مسئول باز/بسته و پورتال ----------
export default function InvoiceModal({ user, open, onClose }) {
    if (!open) return null;

    return createPortal(
        // ✅ با هر بار باز شدن، فرم از نو mount می‌شود → state تازه بدون effect
        <InvoiceForm
            user={user}
            onClose={onClose}
        />,
        document.body,
    );
}

// ---------- فرم: state کاملاً تازه در هر mount ----------
function InvoiceForm({ user, onClose }) {
    // ✅ lazy initializer — فقط یک بار در mount
    const [rows, setRows] = useState(() => [emptyRow()]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const overlayRef = useRef(null);

    const fullName = `${user?.first_name ?? ""} ${
        user?.last_name ?? ""
    }`.trim();

    const isUserActive = user?.is_active === true;

    // فقط Esc — setState در callback (مجاز)
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape" && !saving) onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [saving, onClose]);

    // قفل اسکرول — بدون setState، فقط DOM manipulation
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, []);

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
        setRows((prev) => [...prev, emptyRow()]);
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

            const { error: rpcError } = await supabase.rpc(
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
        } catch {
            setError("خطای غیرمنتظره رخ داد.");
            toast.error("ثبت فاکتور انجام نشد. دوباره تلاش کنید.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            ref={overlayRef}
            onMouseDown={onOverlayClick}
            dir="rtl"
            className="fixed inset-0 z-[120] flex items-center justify-center bg-night-950/50 p-4 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={`صدور فاکتور برای ${fullName}`}
                className={`${estedad.className} flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-night-700/10 bg-white shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none dark:border-cream-50/10 dark:bg-night-800`}
            >
                {/* هدر */}
                <div className="relative flex items-center justify-between border-b border-night-700/10 p-5 dark:border-cream-50/10">
                    <h2
                        className={`${almarai.className} text-2xl font-semibold text-night-900 dark:text-cream-50`}
                    >
                        صدور فاکتور
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="بستن"
                        className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-cream-50/70 dark:hover:text-red-400`}
                    >
                        <LuX className="h-4 w-4" />
                    </button>
                </div>

                {/* بدنه */}
                <div className="overflow-y-auto px-5 py-4">
                    {!isUserActive && (
                        <div className="mb-4 flex items-center gap-2 rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-200">
                            <FaExclamationTriangle className="h-5 w-5 shrink-0 text-yellow-500" />
                            <p>
                                این کاربر در حال حاضر غیرفعال است. امکان ثبت
                                فاکتور جدید برای وی وجود ندارد.
                            </p>
                        </div>
                    )}

                    <div className="mb-4 grid grid-cols-1 gap-2 text-night-800 dark:text-cream-50 sm:grid-cols-2">
                        <p className="flex items-center gap-1 text-lg">
                            <span className="flex items-center gap-1 text-sm text-night-700/60 dark:text-cream-50/60">
                                <FaUser />
                                کاربر:
                            </span>{" "}
                            {fullName || "—"}
                        </p>
                    </div>

                    <p className="flex items-center gap-1 text-amber-500 mb-4 text-xs">
                        <IoIosWarning className="w-4 h-4" />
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
                            className="group mt-1 inline-flex items-center gap-2 rounded-xl bg-night-700/5 px-3 py-2 text-xs font-medium text-night-800 transition hover:bg-night-700/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15 hover:cursor-pointer"
                        >
                            <FaPlus className="group-hover:rotate-90 animation-all duration-200 h-3 w-3" />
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

                    {/* {error && (
                        <p className="mt-3 break-words text-xs text-red-500">
                            {error}
                        </p>
                    )} */}
                </div>

                {/* فوتر */}
                <div className="flex items-center justify-end gap-2 border-t border-night-700/10 px-5 py-3 dark:border-cream-50/10">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className={`w-full cursor-pointer rounded-sm ${BOX} py-2.5 text-sm font-medium text-night-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-800/60 hover:shadow-lg hover:shadow-amber-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:text-cream-50 dark:hover:border-amber-400/40 dark:hover:shadow-black/40`}
                    >
                        انصراف
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || !isUserActive}
                        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-blue-300/30 bg-blue-800/15 py-2.5 text-sm font-medium text-blue-600 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-800/25 hover:shadow-lg hover:shadow-blue-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:bg-blue-800/10 disabled:hover:translate-y-0 dark:border-blue-300/40 dark:text-blue-300 ${
                            !isUserActive
                                ? "cursor-not-allowed bg-blue-800/15 opacity-60"
                                : " bg-blue-800/20 hover:bg-blue-800/25 focus-visible:ring-blue-300/20"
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
        </div>
    );
}

/*

hover:cursor-pointer flex w-full items-center justify-center gap-2 rounded-lg 
                                bg-red-800/20 hover:bg-red-800/25 disabled:bg-red-800/10
                                border border-red-300/20 dark:border-red-300/40 text-red-600 dark:text-red-300  
                                py-2.5 text-sm font-medium transition  

*/