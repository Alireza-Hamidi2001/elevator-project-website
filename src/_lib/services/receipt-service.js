// _lib/services/receipt-service.js
import "server-only";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";
import { RECEIPT_ALLOWED_CONTRACT_STATUSES } from "@/_lib/receipt";

const OPTIONS_LIMIT = 500;

/**
 * لیست وصولی‌ها (صفحه‌بندی‌شده) — یک کوئری واحد با قرارداد، مشتری و ثبت‌کننده.
 * دسترسی را RLS تعیین می‌کند: مدیر/کارشناس بازرگانی همه، کاربر عادی فقط وصولی‌های قراردادهای خودش.
 */
export async function getReceipts({
    page = 1,
    limit = 10,
    contractId = null,
    method = null,
} = {}) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    let q = supabase
        .from("receipts")
        .select(
            `id, contract_id, amount, payment_date, method, note, created_at,
             creator:created_by(first_name, last_name),
             contracts:contract_id(
                 contract_number, status,
                 profiles:user_id(first_name, last_name, phone)
             )`,
            { count: "exact" },
        )
        .order("payment_date", { ascending: false })
        .order("created_at", { ascending: false })
        .range(from, to);

    if (contractId) q = q.eq("contract_id", contractId);
    if (method) q = q.eq("method", method);

    const { data, count, error } = await q;
    throwIfError(error, "getReceipts");

    return {
        receipts: data ?? [],
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
        page: safePage,
    };
}

/**
 * قراردادهای قابل انتخاب در فرم ثبت وصولی، همراه با مانده‌ی حساب.
 * مانده/وصولی/پیش‌فاکتور تأییدشده از توابع محاسباتی دیتابیس می‌آیند (migration)،
 * پس فرمول فقط یک‌جا (contract_debt) نگهداری می‌شود.
 */
export async function getReceiptContractOptions() {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("contracts")
        .select(
            `id, contract_number, status, service_level, total_amount,
             profiles:user_id(first_name, last_name, phone),
             balance:contract_balance,
             paid:contract_paid,
             approved:contract_approved_proformas`,
        )
        .in("status", RECEIPT_ALLOWED_CONTRACT_STATUSES)
        .order("created_at", { ascending: false })
        .limit(OPTIONS_LIMIT);

    throwIfError(error, "getReceiptContractOptions");
    return data ?? [];
}

/**
 * ثبت وصولی از طریق تابع اتمیک create_receipt.
 * خطاها برگردانده می‌شوند (نه throw) تا اکشن بتواند پیام فارسی دیتابیس را به کاربر نشان دهد.
 */
export async function createReceiptRpc({
    contractId,
    amount,
    method,
    paymentDate = null,
    note = null,
}) {
    const supabase = await getSupabase();

    const args = {
        p_contract_id: contractId,
        p_amount: amount,
        p_method: method,
        p_note: note,
    };
    if (paymentDate) args.p_payment_date = paymentDate;

    const { data, error } = await supabase.rpc("create_receipt", args).single();

    if (error) {
        return {
            ok: false,
            code: error.code ?? null,
            message: error.message ?? "",
        };
    }

    return {
        ok: true,
        id: data?.receipt_id ?? null,
        newBalance: Number(data?.new_balance ?? 0),
    };
}

export async function getUserReceiptSummary(userId) {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("contracts")
        .select(
            `id,
             paid:contract_paid,
             balance:contract_balance`,
        )
        .eq("user_id", userId)
        .in("status", RECEIPT_ALLOWED_CONTRACT_STATUSES);

    throwIfError(error, "getUserReceiptSummary");

    let totalPaid = 0;
    let balance = 0;
    for (const c of data ?? []) {
        totalPaid += Number(c.paid ?? 0);
        balance += Number(c.balance ?? 0);
    }

    return {
        totalDebt: balance + totalPaid,
        totalPaid,
        balance,
        contractCount: (data ?? []).length,
    };
}
