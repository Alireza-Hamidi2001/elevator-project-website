// lib/services/invoice-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

const INVOICE_WITH_DETAILS_SELECT = `
    id,
    issued_date,
    issued_time,
    total_discount,
    grand_total,
    created_at,
    invoice_items ( id, description, price, discount, final_price ),
    payments ( id, amount, payment_date, method, note )
`;

/**
 * فاکتورهای یک کاربر با آیتم‌ها و پرداخت‌ها
 */
export async function getInvoicesByUser(userId) {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("invoices")
        .select(INVOICE_WITH_DETAILS_SELECT)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    throwIfError(error, "getInvoicesByUser");
    return data ?? [];
}

/**
 * فاکتورهای یک کاربر + محاسبه بدهی کل
 * (برای UserFinancialModal)
 */
export async function getUserFinancialSummary(userId) {
    const supabase = await getSupabase();

    // ۱. فاکتورها
    const { data: invoices, error: invError } = await supabase
        .from("invoices")
        .select("id, issued_date, grand_total")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    throwIfError(invError, "getUserFinancialSummary (invoices)");

    // ۲. پرداخت‌ها
    const invoiceIds = (invoices || []).map((i) => i.id);
    let allPayments = [];

    if (invoiceIds.length > 0) {
        const { data: pays, error: payError } = await supabase
            .from("payments")
            .select("id, amount, payment_date, method, note, invoice_id")
            .in("invoice_id", invoiceIds)
            .order("payment_date", { ascending: false });

        throwIfError(payError, "getUserFinancialSummary (payments)");
        allPayments = pays ?? [];
    }

    // ۳. مپ پرداخت‌ها به فاکتورها + محاسبه بدهی
    const invoicesWithPayments = (invoices || []).map((inv) => ({
        ...inv,
        payments: allPayments.filter((p) => p.invoice_id === inv.id),
    }));

    let totalDebt = 0;
    for (const inv of invoicesWithPayments) {
        const paid = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount),
            0,
        );
        totalDebt += Number(inv.grand_total) - paid;
    }

    return {
        invoices: invoicesWithPayments,
        payments: allPayments,
        totalDebt,
    };
}
