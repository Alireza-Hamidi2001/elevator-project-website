// app/dashboard/receipts/new/ReceiptForm.jsx
"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaCheckCircle, FaFileContract, FaSearch } from "react-icons/fa";
import { toast } from "@/app/components/toast";
import CustomSelect from "@/app/components/CustomSelect";
import {
    METHOD_LABELS,
    RECEIPT_METHODS,
    formatRial,
    getBalanceState,
} from "@/_lib/receipt";
import { createReceiptAction } from "../actions";

const INITIAL_STATE = { status: "idle", message: "", fieldErrors: {} };

const INPUT =
    "w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-night-900 outline-none transition placeholder:text-night-700/40 focus:border-amber-800/60 focus:ring-2 focus:ring-amber-800/20 dark:border-night-700 dark:bg-night-800 dark:text-cream-50 dark:placeholder:text-cream-50/30";

const SECTION =
    "rounded-2xl border border-cream-300 bg-amber-800/5 p-4 sm:p-5 space-y-4 dark:border-night-700 dark:bg-night-900/60";

const CONTRACT_STATUS_LABEL = {
    active: "فعال",
    finished: "پایان‌یافته",
};

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function toLatinDigits(value) {
    return value
        .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

// فقط رقم، بدون صفر اول، حداکثر ۱۵ رقم (هم‌خوان با اکشن سرور)
function sanitizeAmount(value) {
    return toLatinDigits(value)
        .replace(/\D/g, "")
        .replace(/^0+(?=\d)/, "")
        .slice(0, 15);
}

function normalizeSearch(value) {
    return toLatinDigits(value)
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .trim()
        .toLowerCase();
}

function contractLabel(number) {
    return number
        ? `قرارداد شماره ${Number(number).toLocaleString("fa-IR")}`
        : "قرارداد بدون شماره";
}

function Field({ label, error, hint, children }) {
    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-medium text-night-800 dark:text-cream-50">
                {label}
            </label>
            {children}
            {hint && !error && (
                <p className="text-xs text-night-700/60 dark:text-cream-50/50">
                    {hint}
                </p>
            )}
            {error && (
                <p
                    role="alert"
                    className="text-xs text-red-600 dark:text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

function SummaryItem({ label, children, className = "" }) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800 ${className}`}
        >
            <dt className="text-[0.8rem] text-night-700/60 dark:text-cream-50/50">
                {label}
            </dt>
            <dd className="text-xs font-medium text-night-900 dark:text-cream-50 break-words">
                {children}
            </dd>
        </div>
    );
}

export default function ReceiptForm({ contracts, initialContractId = "" }) {
    const router = useRouter();
    const [state, formAction, isPending] = useActionState(
        createReceiptAction,
        INITIAL_STATE,
    );

    const [contractId, setContractId] = useState(initialContractId);
    const [query, setQuery] = useState("");
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("");
    const [paymentDate, setPaymentDate] = useState("");
    const [note, setNote] = useState("");

    // پیام‌ها: هر بار اکشن تمام شود یک state جدید می‌آید
    useEffect(() => {
        if (state.status === "success") {
            toast.success(state.message);
            router.push("/dashboard/receipts");
        } else if (state.status === "error" && state.message) {
            toast.error(state.message);
        }
    }, [state, router]);

    const selected = useMemo(
        () => contracts.find((c) => c.id === contractId) ?? null,
        [contracts, contractId],
    );

    const visibleContracts = useMemo(() => {
        const q = normalizeSearch(query);
        if (!q) return contracts;
        const list = contracts.filter((c) =>
            normalizeSearch(
                `${c.customer} ${c.number ?? ""} ${c.phone ?? ""}`,
            ).includes(q),
        );
        // قرارداد انتخاب‌شده با تغییر جستجو از لیست نپرد
        if (selected && !list.some((c) => c.id === selected.id)) {
            list.unshift(selected);
        }
        return list;
    }, [contracts, query, selected]);

    const amountNum = Number(amount || 0);
    const balance = selected?.balance ?? null;
    const balanceState = getBalanceState(balance);
    const canReceive = selected !== null && balance !== null && balance > 0;
    const overLimit = canReceive && amountNum > balance;
    const remaining = canReceive ? balance - amountNum : null;

    const locked = isPending || state.status === "success";
    const canSubmit =
        !locked &&
        canReceive &&
        amountNum > 0 &&
        !overLimit &&
        RECEIPT_METHODS.includes(method);

    const fe = state.fieldErrors ?? {};

    if (contracts.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                    <FaFileContract />
                </span>
                <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                    قرارداد فعالی برای ثبت وصولی وجود ندارد.
                </p>
            </div>
        );
    }

    return (
        <form
            action={formAction}
            className="space-y-4"
            noValidate
        >
            {/* ───── ۱) قرارداد ───── */}
            <section className={SECTION}>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-night-800 dark:text-cream-50">
                    <FaFileContract className="h-4 w-4" />
                    قرارداد
                </h2>

                <div className="relative">
                    <FaSearch
                        aria-hidden="true"
                        className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-night-700/40 dark:text-cream-50/40"
                    />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="جستجو بر اساس نام مشتری، شماره قرارداد یا تلفن"
                        aria-label="جستجوی قرارداد"
                        className={`${INPUT} ps-9`}
                    />
                </div>

                <Field
                    label="انتخاب قرارداد"
                    error={fe.contract_id}
                >
                    <CustomSelect
                        name="contract_id"
                        value={contractId}
                        onChange={setContractId}
                        options={visibleContracts.map((c) => ({
                            value: c.id,
                            label: `${contractLabel(c.number)} — ${c.customer}`,
                        }))}
                        placeholder="قرارداد را انتخاب کنید"
                        error={fe.contract_id}
                    />
                    {visibleContracts.length === 0 && (
                        <p className="text-xs text-night-700/60 dark:text-cream-50/50">
                            قراردادی با این جستجو پیدا نشد.
                        </p>
                    )}
                </Field>

                {selected && (
                    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        <SummaryItem label="مشتری">
                            {selected.customer}
                        </SummaryItem>
                        <SummaryItem label="وضعیت قرارداد">
                            {CONTRACT_STATUS_LABEL[selected.status] ??
                                selected.status}
                        </SummaryItem>
                        <SummaryItem label="مبلغ کل قرارداد">
                            {formatRial(selected.total)}
                        </SummaryItem>
                        <SummaryItem label="پیش‌فاکتورهای تأییدشده">
                            {formatRial(selected.approved)}
                        </SummaryItem>
                        <SummaryItem label="وصولی تاکنون">
                            {formatRial(selected.paid)}
                        </SummaryItem>
                        <SummaryItem
                            label="مانده حساب"
                            className="col-span-2 sm:col-span-2"
                        >
                            <span className="flex flex-wrap items-center gap-2">
                                <span className={balanceState?.text}>
                                    {formatRial(balance)}
                                </span>
                                {balanceState && (
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium ${balanceState.classes}`}
                                    >
                                        {balanceState.key === "settled" && (
                                            <FaCheckCircle className="text-xs" />
                                        )}
                                        {balanceState.label}
                                    </span>
                                )}
                            </span>
                        </SummaryItem>
                    </dl>
                )}

                {selected && !canReceive && (
                    <p className="rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                        این قرارداد تسویه شده و مانده‌ای برای دریافت ندارد.
                    </p>
                )}
            </section>

            {/* ───── ۲) اطلاعات وصولی ───── */}
            <section className={SECTION}>
                <h2 className="text-sm font-semibold text-night-800 dark:text-cream-50">
                    اطلاعات وصولی
                </h2>

                <Field
                    label="مبلغ (ریال)"
                    error={fe.amount ?? (overLimit ? "مبلغ از مانده حساب بیشتر است." : null)}
                >
                    <div className="flex gap-2">
                        <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={
                                amount
                                    ? Number(amount).toLocaleString("fa-IR")
                                    : ""
                            }
                            onChange={(e) =>
                                setAmount(sanitizeAmount(e.target.value))
                            }
                            placeholder="مثلاً ۵٬۰۰۰٬۰۰۰"
                            disabled={!canReceive}
                            className={`${INPUT} disabled:cursor-not-allowed disabled:opacity-50`}
                        />
                        <button
                            type="button"
                            disabled={!canReceive}
                            onClick={() =>
                                setAmount(String(Math.floor(balance)))
                            }
                            className="shrink-0 rounded-lg border border-blue-600/30 bg-blue-600/10 px-3 text-xs font-medium text-blue-600 transition hover:bg-blue-600/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-blue-300"
                        >
                            کل مانده
                        </button>
                    </div>
                    <input
                        type="hidden"
                        name="amount"
                        value={amount}
                    />
                </Field>

                {canReceive && amountNum > 0 && !overLimit && (
                    <p
                        className={`rounded-lg border px-3 py-2 text-sm ${
                            remaining === 0
                                ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                        }`}
                    >
                        {remaining === 0
                            ? "با ثبت این مبلغ، قرارداد تسویه می‌شود."
                            : `مانده پس از ثبت: ${formatRial(remaining)}`}
                    </p>
                )}

                <Field
                    label="روش پرداخت"
                    error={fe.method}
                >
                    <div
                        role="radiogroup"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                        {RECEIPT_METHODS.map((m) => (
                            <label
                                key={m}
                                className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm transition ${
                                    method === m
                                        ? "border-blue-800/60 bg-blue-800/15 font-medium text-blue-800 dark:text-blue-300"
                                        : "border-cream-300 bg-white text-night-700 hover:bg-amber-800/5 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/80"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="method"
                                    value={m}
                                    checked={method === m}
                                    onChange={() => setMethod(m)}
                                    className="sr-only"
                                />
                                {METHOD_LABELS[m]}
                            </label>
                        ))}
                    </div>
                </Field>

                <Field
                    label="تاریخ پرداخت (اختیاری)"
                    error={fe.payment_date}
                    hint="اگر خالی بماند، همین لحظه ثبت می‌شود."
                >
                    <input
                        type="date"
                        name="payment_date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className={INPUT}
                    />
                </Field>

                <Field
                    label="توضیحات (اختیاری)"
                    error={fe.note}
                >
                    <textarea
                        name="note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="مثلاً شماره پیگیری یا شماره چک"
                        className={`${INPUT} resize-y`}
                    />
                </Field>
            </section>

            <div className="flex flex-wrap items-center justify-end gap-3">
                <Link
                    href="/dashboard/receipts"
                    className="rounded-sm border border-cream-300 px-4 py-2 text-sm text-night-700 transition hover:bg-cream-100 dark:border-night-700 dark:text-cream-50/80 dark:hover:bg-night-800"
                >
                    انصراف
                </Link>
                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-5 py-2 text-sm font-medium text-blue-500 shadow-sm transition-all duration-200 enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isPending ? "در حال ثبت…" : "ثبت وصولی"}
                </button>
            </div>
        </form>
    );
}
