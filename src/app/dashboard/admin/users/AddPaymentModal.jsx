// app/dashboard/admin/users/AddPaymentModal.jsx
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { FaCheck } from "react-icons/fa";
import SpinnerMini from "@/app/components/SpinnerMini";
import { almarai, estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/app/components/toast";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFaDigits = (input) =>
    String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
const fmtMoney = (n) => toFaDigits(Number(n || 0).toLocaleString("en-US"));

function getNowParts() {
    const now = new Date();
    return {
        date: now.toISOString().split("T")[0],
        time: now.toTimeString().slice(0, 5),
    };
}

export default function AddPaymentModal({
    isOpen,
    onClose,
    invoices,
    onSuccess,
}) {
    if (!isOpen) return null;

    return createPortal(
        <AddPaymentForm
            // ✅ با هر بار باز شدن، فرم remount می‌شود → state تازه، بدون effect
            key="add-payment"
            onClose={onClose}
            invoices={invoices}
            onSuccess={onSuccess}
        />,
        document.body,
    );
}

function AddPaymentForm({ onClose, invoices, onSuccess }) {
    // فاکتورهای دارای مانده — در render محاسبه می‌شود
    const availableInvoices = invoices.filter((inv) => {
        const paid = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount || 0),
            0,
        );
        return Number(inv.grand_total) - paid > 0;
    });

    // ✅ مقدار اولیه از availableInvoices[0] — lazy initializer
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(
        () => availableInvoices[0]?.id ?? null,
    );
    // ✅ تاریخ و ساعت — lazy initializer (فقط یک بار در mount)
    const [paymentDate, setPaymentDate] = useState(() => getNowParts().date);
    const [paymentTime, setPaymentTime] = useState(() => getNowParts().time);
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("cash");
    const [note, setNote] = useState("");
    const [saving, setSaving] = useState(false);

    // ✅ مقدار مؤثر انتخاب — اگر انتخاب کاربر هنوز معتبر است همان، وگرنه اولی
    const effectiveId =
        selectedInvoiceId &&
        availableInvoices.some((i) => i.id === selectedInvoiceId)
            ? selectedInvoiceId
            : availableInvoices[0]?.id ?? null;

    const selectedInvoice = availableInvoices.find(
        (inv) => inv.id === effectiveId,
    );

    let maxAmount = 0;
    if (selectedInvoice) {
        const paid = (selectedInvoice.payments || []).reduce(
            (s, p) => s + Number(p.amount || 0),
            0,
        );
        maxAmount = Number(selectedInvoice.grand_total) - paid;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const numAmount = Number(amount);

        if (!numAmount || numAmount <= 0) {
            toast.error("مبلغ پرداختی معتبر نیست.");
            return;
        }
        if (numAmount > maxAmount) {
            toast.error("مبلغ پرداختی نمی‌تواند بیشتر از مانده فاکتور باشد.");
            return;
        }
        if (!paymentDate || !paymentTime) {
            toast.error("لطفاً تاریخ و ساعت پرداخت را وارد کنید.");
            return;
        }

        setSaving(true);
        try {
            const dateObj = new Date(`${paymentDate}T${paymentTime}:00`);

            const supabase = createClient();
            const { error } = await supabase.from("payments").insert({
                invoice_id: effectiveId,
                amount: numAmount,
                method,
                note,
                payment_date: dateObj.toISOString(),
            });

            if (error) throw error;

            toast.success("پرداخت با موفقیت ثبت شد.");
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err.message || "خطا در ثبت پرداخت.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-[150] flex items-center justify-center p-4"
            dir="rtl"
        >
            <div
                onClick={() => !saving && onClose()}
                className="absolute inset-0 bg-night-950/50 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
            />
            <div
                className={`${estedad.className} relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-night-800 animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)]`}
            >
                <button
                    onClick={onClose}
                    disabled={saving}
                    className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-night-700/60 hover:bg-night-700/5 disabled:opacity-40 dark:text-cream-50/60 dark:hover:bg-cream-50/10"
                >
                    <LuX className="h-4 w-4" />
                </button>

                <h2
                    className={`${almarai.className} mb-4 text-center text-2xl text-night-900 dark:text-cream-50`}
                >
                    ثبت پرداخت جدید
                </h2>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >
                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            انتخاب فاکتور
                        </label>
                        <select
                            value={effectiveId ?? ""}
                            onChange={(e) =>
                                setSelectedInvoiceId(e.target.value)
                            }
                            className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                        >
                            {availableInvoices.map((inv) => {
                                const paid = (inv.payments || []).reduce(
                                    (s, p) => s + Number(p.amount || 0),
                                    0,
                                );
                                const remaining =
                                    Number(inv.grand_total) - paid;
                                return (
                                    <option
                                        key={inv.id}
                                        value={inv.id}
                                    >
                                        فاکتور {inv.issued_date} - مانده:{" "}
                                        {fmtMoney(remaining)} ریال
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            مبلغ پرداختی (ریال) - حداکثر {fmtMoney(maxAmount)}
                        </label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="مثلا ۵۰۰۰۰۰۰"
                            className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                                تاریخ پرداخت
                            </label>
                            <input
                                type="date"
                                value={paymentDate}
                                onChange={(e) => setPaymentDate(e.target.value)}
                                className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                                ساعت پرداخت
                            </label>
                            <input
                                type="time"
                                value={paymentTime}
                                onChange={(e) => setPaymentTime(e.target.value)}
                                className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            روش پرداخت
                        </label>
                        <select
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                            className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                        >
                            <option value="cash">نقد</option>
                            <option value="card">کارت به کارت</option>
                            <option value="cheque">چک</option>
                            <option value="transfer">حواله</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            توضیحات (اختیاری)
                        </label>
                        <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="مثلا: پرداخت حضوری"
                            className="w-full rounded-xl border border-night-700/15 bg-white px-3 py-2 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                        />
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="flex-1 rounded-xl bg-night-700/5 py-2.5 text-sm font-medium text-night-800 hover:bg-night-700/10 disabled:opacity-50 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15 hover:cursor-pointer"
                        >
                            انصراف
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium disabled:opacity-70 hover:cursor-pointer text-emerald-800 dark:text-emerald-400 border border-emerald-800/10  dark:border-emerald-600/20 bg-emerald-600/10  hover:bg-emerald-600/20"
                        >
                            {saving ? (
                                <SpinnerMini />
                            ) : (
                                <FaCheck className="h-4 w-4" />
                            )}
                            تایید پرداخت
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
