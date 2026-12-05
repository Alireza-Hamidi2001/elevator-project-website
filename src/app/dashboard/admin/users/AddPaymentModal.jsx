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
import CustomSelect from "@/app/components/CustomSelect";
import PersianDatePicker from "@/app/components/PersianDatePicker"; // 👈 اضافه شد

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFaDigits = (input) =>
    String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
const fmtMoney = (n) => toFaDigits(Number(n || 0).toLocaleString("en-US"));

// 👈 گزینه‌های روش پرداخت
const PAYMENT_METHODS = [
    { value: "cash", label: "نقد" },
    { value: "card", label: "کارت به کارت" },
    { value: "cheque", label: "چک" },
    { value: "transfer", label: "حواله" },
];

// 👈 تاریخ امروز به میلادی (برای مقدار اولیه PersianDatePicker)
function getTodayGregorian() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// 👈 ساعت فعلی
function getNowTime() {
    return new Date().toTimeString().slice(0, 5);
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
            key="add-payment"
            onClose={onClose}
            invoices={invoices}
            onSuccess={onSuccess}
        />,
        document.body,
    );
}

function AddPaymentForm({ onClose, invoices, onSuccess }) {
    // فاکتورهای دارای مانده
    const availableInvoices = invoices.filter((inv) => {
        const paid = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount || 0),
            0,
        );
        return Number(inv.grand_total) - paid > 0;
    });

    // 👈 تبدیل فاکتورها به گزینه‌های دراپ‌داون
    const invoiceOptions = availableInvoices.map((inv) => {
        const paid = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount || 0),
            0,
        );
        const remaining = Number(inv.grand_total) - paid;
        return {
            value: inv.id,
            label: `فاکتور ${inv.issued_date} - مانده: ${fmtMoney(
                remaining,
            )} ریال`,
        };
    });

    const [selectedInvoiceId, setSelectedInvoiceId] = useState(
        () => availableInvoices[0]?.id ?? "",
    );
    // 👈 تاریخ به میلادی ذخیره می‌شود (PersianDatePicker خروجی میلادی می‌دهد)
    const [paymentDate, setPaymentDate] = useState(() => getTodayGregorian());
    const [paymentTime, setPaymentTime] = useState(() => getNowTime());
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("cash");
    const [note, setNote] = useState("");
    const [saving, setSaving] = useState(false);

    const effectiveId =
        selectedInvoiceId &&
        availableInvoices.some((i) => i.id === selectedInvoiceId)
            ? selectedInvoiceId
            : availableInvoices[0]?.id ?? "";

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
                    {/* 👈 دراپ‌داون فاکتور */}
                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            انتخاب فاکتور
                        </label>
                        <CustomSelect
                            value={effectiveId}
                            onChange={setSelectedInvoiceId}
                            options={invoiceOptions}
                            placeholder="انتخاب فاکتور"
                        />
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
                            className="w-full rounded-sm border border-night-700/15 bg-white px-3 py-2.4 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                                تاریخ پرداخت
                            </label>
                            {/* 👈 انتخاب تاریخ شمسی (خروجی میلادی برای دیتابیس) */}
                            <PersianDatePicker
                                name="paymentDate"
                                value={paymentDate}
                                onChange={(v) => setPaymentDate(v)}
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
                                className="w-full rounded-sm border border-night-700/15 bg-white px-3 py-2.4 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                                required
                            />
                        </div>
                    </div>

                    {/* 👈 دراپ‌داون روش پرداخت */}
                    <div>
                        <label className="mb-1 block text-sm text-night-700/70 dark:text-cream-50/70">
                            روش پرداخت
                        </label>
                        <CustomSelect
                            value={method}
                            onChange={setMethod}
                            options={PAYMENT_METHODS}
                            placeholder="انتخاب روش پرداخت..."
                        />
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
                            className="w-full rounded-md border border-night-700/15 bg-white px-3 py-2.5 text-sm text-night-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-cream-50/15 dark:bg-night-900 dark:text-cream-50"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="text-center flex-1 rounded-sm bg-night-700/5 py-2.5 text-sm font-medium text-night-800 hover:bg-night-700/10 disabled:opacity-50 dark:bg-cream-50/10 dark:text-cream-50 dark:hover:bg-cream-50/15 hover:cursor-pointer"
                        >
                            انصراف
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className={` px-4 py-1.5 rounded-sm text-xs sm:text-sm font-medium text-blue-500 border border-blue-600/30 bg-blue-600/15 shadow-sm hover:-translate-y-0.5 ${
                                saving && "grayscale-100 hover:translate-y-0"
                            } transition-all duration-200`}
                        >
                            {saving ? (
                                <p className="hover:cursor-not-allowed flex items-center justify-center gap-2 text-[1rem]">
                                    <SpinnerMini />
                                    درحال ثبت
                                </p>
                            ) : (
                                <p className="flex items-center justify-center gap-2 hover:cursor-pointer text-[1rem]">
                                    <FaCheck className="h-4 w-4" />
                                    تایید پرداخت
                                </p>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
