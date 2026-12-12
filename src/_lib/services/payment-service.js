// lib/services/payment-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

/**
 * پرداخت‌های یک فاکتور
 */
export async function getPaymentsByInvoice(invoiceId) {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("payments")
        .select("id, amount, payment_date, method, note, invoice_id")
        .eq("invoice_id", invoiceId)
        .order("payment_date", { ascending: false });

    throwIfError(error, "getPaymentsByInvoice");
    return data ?? [];
}

/**
 * پرداخت‌های یک کاربر (از طریق فاکتورهایش)
 */
export async function getPaymentsByUser(userId) {
    const supabase = await getSupabase();

    // ۱. شناسه فاکتورهای کاربر
    const { data: invoices, error: invError } = await supabase
        .from("invoices")
        .select("id")
        .eq("user_id", userId);

    throwIfError(invError, "getPaymentsByUser (invoices)");

    const invoiceIds = (invoices || []).map((i) => i.id);
    if (invoiceIds.length === 0) return [];

    // ۲. پرداخت‌های آن فاکتورها
    const { data, error } = await supabase
        .from("payments")
        .select("id, amount, payment_date, method, note, invoice_id")
        .in("invoice_id", invoiceIds)
        .order("payment_date", { ascending: false });

    throwIfError(error, "getPaymentsByUser (payments)");
    return data ?? [];
}
