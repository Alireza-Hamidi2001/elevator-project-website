// app/dashboard/admin/users/UserFinancialModal.jsx
"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { LuX, LuPlus } from "react-icons/lu";
import { FaHistory, FaReceipt, FaUser } from "react-icons/fa";
import SpinnerMini from "@/app/components/SpinnerMini";
import { estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/app/components/toast";
import AddPaymentModal from "./AddPaymentModal";
import { FaMoneyCheckDollar } from "react-icons/fa6";
import { almarai } from "@/app/_fonts/fonts";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFaDigits = (input) =>
    String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
const fmtMoney = (n) => toFaDigits(Number(n || 0).toLocaleString("en-US"));

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

export default function UserFinancialModal({ user, open, onClose }) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        invoices: [],
        payments: [],
        totalDebt: 0,
    });
    const [refreshKey, setRefreshKey] = useState(0);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);

    useEffect(() => {
        if (!open || !user?.id) return;

        let cancelled = false;

        async function loadData() {
            setLoading(true);
            try {
                const supabase = createClient();

                // ۱. فاکتورها را بگیر
                const { data: invoices, error: invError } = await supabase
                    .from("invoices")
                    .select("id, issued_date, grand_total, created_at")
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false });

                if (invError) throw invError;
                if (cancelled) return;

                // ۲. پرداخت‌ها را با شناسه فاکتورها بگیر
                const invoiceIds = (invoices || []).map((i) => i.id);
                let allPayments = [];
                if (invoiceIds.length > 0) {
                    const { data: pays, error: payError } = await supabase
                        .from("payments")
                        .select(
                            "id, amount, payment_date, method, note, invoice_id",
                        )
                        .in("invoice_id", invoiceIds)
                        .order("payment_date", { ascending: false });
                    if (payError) throw payError;
                    if (cancelled) return;
                    allPayments = pays || [];
                }

                // ۳. پرداخت‌ها را به فاکتورها مپ کن
                const invoicesWithPayments = (invoices || []).map((inv) => ({
                    ...inv,
                    payments: allPayments.filter(
                        (p) => p.invoice_id === inv.id,
                    ),
                }));

                // ۴. محاسبه بدهی کل
                let totalDebt = 0;
                invoicesWithPayments.forEach((inv) => {
                    const paid = (inv.payments || []).reduce(
                        (s, p) => s + Number(p.amount),
                        0,
                    );
                    totalDebt += Number(inv.grand_total) - paid;
                });

                setData({
                    invoices: invoicesWithPayments,
                    payments: allPayments,
                    totalDebt,
                });
            } catch (err) {
                if (!cancelled) {
                    console.error(err);
                    toast.error("خطا در دریافت اطلاعات مالی.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadData();

        return () => {
            cancelled = true;
        };
    }, [open, user?.id, refreshKey]);

    function handlePaymentSuccess() {
        setPaymentModalOpen(false);
        setRefreshKey((k) => k + 1);
    }

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            dir="rtl"
        >
            <div
                onClick={onClose}
                className="absolute inset-0 bg-night-950/40 backdrop-blur-md animate-[fadeIn_200ms_ease-out] dark:bg-night-950/70"
            />
            <div
                className={`${estedad.className} relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-night-700/10 bg-white shadow-2xl animate-[popIn_250ms_cubic-bezier(0.16,1,0.3,1)] dark:border-cream-50/10 dark:bg-night-800`}
            >
                <button
                    onClick={onClose}
                    className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-cream-50/70 dark:hover:text-red-400`}
                >
                    <LuX className="h-4 w-4" />
                </button>

                <div className="border-b border-night-700/10 px-6 pb-4 pt-6 dark:border-cream-50/10">
                    <h2
                        className={`${almarai.className} text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        کارنامه مالی کاربر
                    </h2>
                    <p className="flex items-center gap-2 mt-1 text-sm text-night-700/70 dark:text-cream-50/60">
                        <FaUser />
                        {`${user.first_name || ""} ${
                            user.last_name || ""
                        }`.trim() || "کاربر"}
                    </p>
                </div>

                <div className="overflow-y-auto px-6 py-5">
                    {loading ? (
                        <div className="flex items-center justify-center gap-3 py-16 text-night-700/70 dark:text-cream-50/70">
                            <SpinnerMini />
                            <p className="text-sm">درحال محاسبه کارنامه مالی</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* کارت بدهی کل */}
                            <div className="rounded-xl bg-amber-800/10 p-4 text-center dark:bg-night-900">
                                <p className="text-sm font-medium text-amber-800 dark:text-amber-400/60">
                                    کل بدهی فعلی
                                </p>
                                <p className="mt-1 text-2xl font-black text-amber-800 dark:text-amber-400">
                                    {fmtMoney(data.totalDebt)}{" "}
                                    <span className="text-sm font-normal">
                                        ریال
                                    </span>
                                </p>
                            </div>

                            {/* دکمه ثبت پرداخت */}
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setPaymentModalOpen(true)}
                                    className="group flex items-center gap-1.5 rounded-sm px-4 py-2 text-sm font-medium text-blue-800 dark:text-blue-400 border border-blue-800/10  dark:border-blue-600/20 bg-blue-600/10  hover:bg-blue-600/20 hover:cursor-pointer transition"
                                >
                                    <LuPlus className="animation-all duration-200 group-hover:rotate-90 h-4 w-4" />
                                    ثبت پرداخت جدید
                                </button>
                            </div>

                            {/* لیست فاکتورها */}
                            <div>
                                <h3 className="flex items-center gap-2 mb-3 text-night-800 dark:text-cream-50">
                                    <FaMoneyCheckDollar className="h-5 w-5" />
                                    فاکتورها و وضعیت پرداخت
                                </h3>
                                {data.invoices.length === 0 ? (
                                    <p className="text-night-800/50 dark:text-cream-50/50 bg-amber-800/5 dark:bg-night-900  border border-amber-800/10 dark:border-cream-50/10 flex items-center justify-between rounded-xl p-3 text-sm">
                                        هنوز فاکتوری برای این کاربر ثبت نشده
                                        است.
                                    </p>
                                ) : (
                                    <div className="space-y-1">
                                        {data.invoices.map((inv) => {
                                            const paid = (
                                                inv.payments || []
                                            ).reduce(
                                                (s, p) => s + Number(p.amount),
                                                0,
                                            );
                                            const remaining =
                                                Number(inv.grand_total) - paid;
                                            return (
                                                <div
                                                    key={inv.id}
                                                    className="bg-amber-800/5 dark:bg-night-900  border border-amber-800/10 dark:border-cream-50/10 flex items-center justify-between rounded-xl p-3 text-sm"
                                                >
                                                    <div>
                                                        <p className="font-medium text-night-900 dark:text-cream-50">
                                                            فاکتور{" "}
                                                            {inv.issued_date}
                                                        </p>
                                                        <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                                                            مبلغ:{" "}
                                                            {fmtMoney(
                                                                inv.grand_total,
                                                            )}{" "}
                                                            - مانده:{" "}
                                                            {fmtMoney(
                                                                remaining,
                                                            )}
                                                        </p>
                                                    </div>
                                                    {remaining > 0 ? (
                                                        <span className="rounded-lg bg-amber-800/15 px-2.5 py-1 text-xs font-medium text-yellow-800 dark:bg-amber-800/30 dark:text-yellow-300">
                                                            مانده دارد
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-lg border border-emerald-800/10 bg-emerald-600/10 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-600/20 dark:text-emerald-300">
                                                            تسویه شده
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* تاریخچه پرداخت‌ها */}
                            <div>
                                <h3 className="flex items-center gap-2 mb-3 text-night-800 dark:text-cream-50">
                                    <FaHistory />
                                    تاریخچه پرداخت‌ها
                                </h3>
                                {data.payments.length === 0 ? (
                                    <p className="text-night-800/50 dark:text-cream-50/50 bg-amber-800/5 dark:bg-night-900  border border-amber-800/10 dark:border-cream-50/10 flex items-center justify-between rounded-xl p-3 text-sm">
                                        هیچ پرداختی ثبت نشده است.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {data.payments.map((p) => (
                                            <div
                                                key={p.id}
                                                className="flex items-center justify-between rounded-xl bg-amber-800/5 dark:bg-night-900  border border-amber-800/10 dark:border-cream-50/10 p-3 text-sm"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <FaReceipt className="text-night-700/40 dark:text-cream-50/40" />
                                                    <div>
                                                        <p className="font-medium text-night-900 dark:text-cream-50">
                                                            {fmtMoney(p.amount)}{" "}
                                                            ریال
                                                        </p>
                                                        <p className="text-xs text-night-700/60 dark:text-cream-50/60">
                                                            {new Date(
                                                                p.payment_date,
                                                            ).toLocaleDateString(
                                                                "fa-IR",
                                                            )}{" "}
                                                            -{" "}
                                                            {p.note ||
                                                                "بدون توضیح"}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                                                    {p.method === "cash"
                                                        ? "نقد"
                                                        : p.method === "card"
                                                        ? "کارت"
                                                        : "سایر"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <AddPaymentModal
                isOpen={paymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                invoices={data.invoices}
                allInvoices={data.invoices} // 👈 اضافه شد (برای اعتبارسنجی)
                onSuccess={handlePaymentSuccess}
            />
        </div>,
        document.body,
    );
}
