// app/dashboard/receipts/new/ReceiptForm.jsx
"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaCheckCircle, FaFileContract } from "react-icons/fa";
import { toast } from "@/app/components/toast";
import PersianDatePicker from "@/app/components/PersianDatePicker";
import SpinnerMini from "@/app/components/SpinnerMini";
import ContractSearchSelect from "./ContractSearchSelect";
import {
    METHOD_LABELS,
    RECEIPT_METHODS,
    RECEIPT_BANKS,
    BANK_LABELS,
    formatRial,
    getBalanceState,
} from "@/_lib/receipt";
import { createReceiptAction } from "../actions";

const INITIAL_STATE = { status: "idle", message: "", fieldErrors: {} };
const CONTRACT_STATUS_LABEL = { active: "فعال", finished: "پایان‌یافته" };

const MUTED = "text-night-700/60 dark:text-cream-50/60";
const STRONG = "text-night-900 dark:text-cream-50";
const LINE = "border-night-700/10 dark:border-cream-50/10";

const inputCls = (error, extra = "") =>
    `w-full rounded-sm border bg-cream-200/40 px-4 text-base outline-none transition-colors placeholder:text-night-700/40 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-night-700/40 dark:placeholder:text-cream-50/40 sm:text-sm ${STRONG} ${
        error
            ? "border-red-500/70 focus:border-red-600"
            : "border-night-700/15 hover:border-night-700/30 focus:border-night-700/50 dark:border-white/20 dark:hover:border-white/30 dark:focus:border-white/50"
    } ${extra}`;

function sanitizeAmount(value) {
    return value
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/\D/g, "")
        .replace(/^0+(?=\d)/, "")
        .slice(0, 15);
}

const fa = (n) => n.toLocaleString("fa-IR");

function Section({ step, title, children }) {
    return (
        <section
            className={`min-w-0 rounded-sm border bg-white p-4 shadow-sm dark:bg-night-800 sm:p-6 ${LINE}`}
        >
            <h2
                className={`mb-5 flex items-center gap-3 text-base font-bold ${STRONG}`}
            >
                <p className="flex items-center justify-center border border-amber-800/30 dark:border-white/30 w-7 h-7 bg-cream-100 dark:bg-night-700 rounded-full text-xs">
                    {fa(step)}
                </p>
                {title}
            </h2>
            <div className="space-y-4">{children}</div>
        </section>
    );
}

function Field({ id, label, optional, error, hint, asSpan, children }) {
    const Label = asSpan ? "span" : "label";
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <Label
                htmlFor={asSpan ? undefined : id}
                className={`text-xs ${MUTED}`}
            >
                {label}
                {optional && <span className="opacity-70"> (اختیاری)</span>}
            </Label>
            {children}
            {hint && !error && <p className={`text-[11px] ${MUTED}`}>{hint}</p>}
            {error && (
                <p
                    id={id ? `${id}-error` : undefined}
                    role="alert"
                    className="text-xs font-medium text-red-600 dark:text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

function ProgressRing({ percent, nextPercent, empty }) {
    const arc = (value, color) => (
        <circle
            cx="18"
            cy="18"
            r="15.9155"
            fill="none"
            strokeWidth="3.2"
            strokeLinecap="round"
            className={`transition-all duration-500 motion-reduce:transition-none ${color}`}
            style={{
                strokeDasharray: `${value} 100`,
                opacity: value > 0 ? 1 : 0,
            }}
        />
    );

    return (
        <div
            role="progressbar"
            aria-label="پیشرفت وصولی"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="relative h-40 w-40 shrink-0"
        >
            <svg
                viewBox="0 0 36 36"
                className="h-full w-full -rotate-90"
            >
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    strokeWidth="3.2"
                    className="stroke-night-700/10 dark:stroke-cream-50/10"
                />
                {arc(nextPercent, "stroke-amber-400")}
                {arc(percent, "stroke-emerald-500")}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl ${STRONG}`}>
                    {empty ? "—" : `${fa(percent)}٪`}
                </span>
                <span className={`text-[0.6rem] ${MUTED}`}>وصول‌شده</span>
                {nextPercent > percent && (
                    <span className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                        پس از ثبت {fa(nextPercent)}٪
                    </span>
                )}
            </div>
        </div>
    );
}

function Row({ label, dot, children }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
            <dt className={`flex items-center gap-2 text-xs ${MUTED}`}>
                <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${dot}`}
                />
                {label}
            </dt>
            <dd className={`text-sm ${STRONG}`}>{children}</dd>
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
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("");
    const [bank, setBank] = useState("");
    const [paymentDate, setPaymentDate] = useState("");
    const [note, setNote] = useState("");

    useEffect(() => {
        if (state.status === "success") {
            toast.success(state.message);
            router.push("/dashboard/receipts");
        } else if (state.status === "error" && state.message) {
            toast.error(state.message);
        }
    }, [state, router]);

    const selected = contracts.find((c) => c.id === contractId) ?? null;
    const amountNum = Number(amount || 0);
    const balance = selected?.balance ?? null;
    const balanceState = getBalanceState(balance);
    const canReceive = selected !== null && balance !== null && balance > 0;
    const overLimit = canReceive && amountNum > balance;
    const remaining = canReceive ? balance - amountNum : null;

    const approved = Number(selected?.approved ?? 0);
    const paid = Number(selected?.paid ?? 0);
    const toPercent = (value) =>
        approved > 0 ? Math.min(100, Math.floor((value * 100) / approved)) : 0;
    const percent = toPercent(paid);
    const nextPercent = toPercent(
        paid + (canReceive && !overLimit ? amountNum : 0),
    );

    const locked = isPending || state.status === "success";
    const canSubmit =
        !locked &&
        canReceive &&
        amountNum > 0 &&
        !overLimit &&
        RECEIPT_METHODS.includes(method) &&
        RECEIPT_BANKS.includes(bank);

    const fe = state.fieldErrors ?? {};
    const amountError =
        fe.amount ?? (overLimit ? "مبلغ از مانده حساب بیشتر است." : null);

    if (contracts.length === 0) {
        return (
            <div
                className={`flex flex-col items-center gap-3 rounded-sm border border-dashed bg-white px-6 py-14 text-center dark:bg-night-900 ${LINE}`}
            >
                <FaFileContract className={`text-3xl ${MUTED}`} />
                <p className={`text-sm ${MUTED}`}>
                    قرارداد فعالی برای ثبت وصولی وجود ندارد.
                </p>
            </div>
        );
    }

    return (
        <form
            action={formAction}
            noValidate
            className="mx-auto max-w-3xl space-y-4"
        >
            <div
                inert={locked}
                aria-busy={isPending}
                className={`space-y-4 transition-opacity ${
                    locked ? "opacity-60" : ""
                }`}
            >
                <Section
                    step={1}
                    title="قرارداد"
                >
                    <Field
                        asSpan
                        label="انتخاب قرارداد"
                        error={fe.contract_id}
                    >
                        <ContractSearchSelect
                            contracts={contracts}
                            value={contractId}
                            onChange={setContractId}
                            error={fe.contract_id}
                        />
                    </Field>

                    {selected && (
                        <div
                            className={`rounded-sm border bg-cream-200/30 p-4 dark:bg-night-900/50 ${LINE}`}
                        >
                            <div
                                className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${LINE}`}
                            >
                                <p
                                    className={`min-w-0 truncate font-bold ${STRONG}`}
                                >
                                    {selected.customer}
                                </p>
                                <span
                                    className={`rounded-full border px-3 py-0.5 text-[11px] ${LINE} ${MUTED}`}
                                >
                                    {CONTRACT_STATUS_LABEL[selected.status] ??
                                        selected.status}
                                </span>
                            </div>

                            <div className="flex flex-col items-center gap-4 pt-4 sm:flex-row sm:gap-6">
                                <ProgressRing
                                    percent={percent}
                                    nextPercent={nextPercent}
                                    empty={approved <= 0}
                                />
                                <dl className="w-full min-w-0 flex-1 divide-y divide-night-700/10 dark:divide-cream-50/10">
                                    <Row
                                        label="پیش‌فاکتورهای تأییدشده"
                                        dot="bg-night-700/40 dark:bg-cream-50/40"
                                    >
                                        {formatRial(selected.approved)}
                                    </Row>
                                    <Row
                                        label="وصولی تاکنون"
                                        dot="bg-emerald-500"
                                    >
                                        {formatRial(selected.paid)}
                                    </Row>
                                    <Row
                                        label="مانده حساب"
                                        dot="bg-amber-400"
                                    >
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={balanceState?.text}
                                            >
                                                {formatRial(balance)}
                                            </span>
                                            {balanceState && (
                                                <span
                                                    className={`rounded-md border px-1.5 py-0.5 text-[10px] ${balanceState.classes}`}
                                                >
                                                    {balanceState.label}
                                                </span>
                                            )}
                                        </span>
                                    </Row>
                                    <Row
                                        label="مبلغ کل قرارداد"
                                        dot="bg-transparent"
                                    >
                                        {formatRial(selected.total)}
                                    </Row>
                                </dl>
                            </div>
                        </div>
                    )}

                    {selected && !canReceive && (
                        <p
                            role="status"
                            className={`rounded-sm border px-4 py-3 text-sm ${LINE} ${STRONG}`}
                        >
                            {approved <= 0
                                ? "این قرارداد هنوز پیش‌فاکتور تأییدشده‌ای ندارد."
                                : "این قرارداد مانده‌ای برای دریافت ندارد."}
                        </p>
                    )}
                </Section>

                <Section
                    step={2}
                    title="اطلاعات وصولی"
                >
                    <div className="grid items-start gap-4 sm:grid-cols-2">
                        <Field
                            id="amount_display"
                            label="مبلغ (ریال)"
                            error={amountError}
                        >
                            <input
                                id="amount_display"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                value={amount ? fa(Number(amount)) : ""}
                                onChange={(e) =>
                                    setAmount(sanitizeAmount(e.target.value))
                                }
                                disabled={!canReceive}
                                aria-invalid={!!amountError}
                                aria-describedby={
                                    amountError
                                        ? "amount_display-error"
                                        : undefined
                                }
                                className={inputCls(
                                    amountError,
                                    "h-11 font-semibold",
                                )}
                            />
                            <input
                                type="hidden"
                                name="amount"
                                value={amount}
                            />
                        </Field>

                        <Field
                            asSpan
                            optional
                            label="تاریخ پرداخت"
                            error={fe.payment_date}
                            hint="اگر خالی بماند، همین لحظه ثبت می‌شود."
                        >
                            <PersianDatePicker
                                name="payment_date"
                                value={paymentDate}
                                onChange={setPaymentDate}
                                error={fe.payment_date}
                            />
                        </Field>
                    </div>

                    {canReceive && amountNum > 0 && !overLimit && (
                        <p
                            role="status"
                            className="flex items-center gap-2 rounded-sm bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
                        >
                            {remaining === 0 && <FaCheckCircle />}
                            {remaining === 0
                                ? "با ثبت این مبلغ، قرارداد تسویه می‌شود."
                                : `مانده پس از ثبت: ${formatRial(remaining)}`}
                        </p>
                    )}

                    <Field
                        asSpan
                        label="روش پرداخت"
                        error={fe.method}
                    >
                        <div
                            role="radiogroup"
                            aria-label="روش پرداخت"
                            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                        >
                            {RECEIPT_METHODS.map((m) => (
                                <label
                                    key={m}
                                    className={`relative flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-amber-500/20 ${
                                        method === m
                                            ? "border-amber-500 bg-amber-50 text-amber-700 shadow-sm dark:bg-amber-500/10 dark:text-amber-300"
                                            : `border-night-700/15 bg-white hover:border-amber-500/50 hover:bg-amber-50/40 dark:border-cream-50/15 dark:bg-night-800/60 dark:hover:bg-amber-500/5`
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
                                    {method === m && <FaCheckCircle />}
                                    {METHOD_LABELS[m]}
                                </label>
                            ))}
                        </div>
                    </Field>

                    <Field
                        asSpan
                        label="بانک"
                        error={fe.bank}
                    >
                        <div
                            role="radiogroup"
                            aria-label="بانک"
                            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                        >
                            {RECEIPT_BANKS.map((b) => (
                                <label
                                    key={b}
                                    className={`relative flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                                        bank === b
                                            ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm dark:bg-blue-500/10 dark:text-blue-300"
                                            : `border-night-700/15 bg-white hover:border-blue-500/50 hover:bg-blue-50/40 dark:border-cream-50/15 dark:bg-night-800/60 dark:hover:bg-blue-500/5`
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="bank"
                                        value={b}
                                        checked={bank === b}
                                        onChange={() => setBank(b)}
                                        className="sr-only"
                                    />
                                    {bank === b && <FaCheckCircle />}
                                    {BANK_LABELS[b]}
                                </label>
                            ))}
                        </div>
                    </Field>

                    <Field
                        id="note"
                        label="توضیحات"
                        optional
                        error={fe.note}
                        hint={`${fa(note.length)} از ${fa(500)} کاراکتر`}
                    >
                        <textarea
                            id="note"
                            name="note"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            maxLength={500}
                            rows={3}
                            aria-invalid={!!fe.note}
                            aria-describedby={
                                fe.note ? "note-error" : undefined
                            }
                            className={inputCls(
                                fe.note,
                                "resize-y py-3 leading-7",
                            )}
                        />
                    </Field>
                </Section>
            </div>

            <div
                className={`sticky bottom-0 z-40 flex items-center justify-between gap-3 rounded-sm border bg-white/90 p-3 shadow-lg backdrop-blur-md dark:bg-night-900/90 sm:px-5 ${LINE}`}
            >
                <div className="hidden min-w-0 sm:block">
                    <p className={`text-[11px] ${MUTED}`}>مبلغ وصولی</p>
                    <p className="truncate font-bold text-amber-800 dark:text-amber-300">
                        {fa(amountNum)} ریال
                    </p>
                </div>
                <div className="flex w-full gap-2 sm:w-auto">
                    <Link
                        href="/dashboard/receipts"
                        className={`flex h-11 items-center rounded-sm border px-5 text-sm hover:bg-night-700/5 dark:hover:bg-cream-50/10 ${LINE} ${STRONG}`}
                    >
                        انصراف
                    </Link>
                    <button
                        type="submit"
                        disabled={!canSubmit}
                        className="cursor-pointer flex h-11 flex-1 items-center justify-center gap-2 rounded-sm bg-blue-800 px-8 text-sm text-cream-50 transition-colors enabled:hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                        {isPending && <SpinnerMini />}
                        {isPending ? "در حال ثبت" : "ثبت وصولی"}
                    </button>
                </div>
            </div>
        </form>
    );
}
