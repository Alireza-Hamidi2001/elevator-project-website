// lib/services/invoice-service.client.js
// ⚠️ این فایل در کلاینت استفاده می‌شود — server-only نگذار

import { createClient } from "@/_lib/supabase/client";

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
 * ۱. فاکتورهای یک کاربر (کلاینت)
 * برای UserInvoicesModalClient وقتی initialInvoices خالی است
 */
export async function getInvoicesByUserClient(userId) {
    const supabase = createClient();

    const { data, error } = await supabase
        .from("invoices")
        .select(INVOICE_WITH_DETAILS_SELECT)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
}

/**
 * ۲. حذف فاکتور (کلاینت)
 * برای DeleteInvoiceModal
 */
export async function deleteInvoiceClient(invoiceId) {
    const supabase = createClient();

    const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoiceId);

    if (error) throw error;
}

/**
 * ۳. خلاصه مالی کاربر (کلاینت)
 * برای UserFinancialModal — فاکتورها + پرداخت‌ها + بدهی کل
 */
export async function getUserFinancialSummary(userId) {
    const supabase = createClient();

    // فاکتورها
    const { data: invoices, error: invError } = await supabase
        .from("invoices")
        .select("id, issued_date, grand_total")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (invError) throw invError;

    // پرداخت‌ها
    const invoiceIds = (invoices || []).map((i) => i.id);
    let allPayments = [];

    if (invoiceIds.length > 0) {
        const { data: pays, error: payError } = await supabase
            .from("payments")
            .select("id, amount, payment_date, method, note, invoice_id")
            .in("invoice_id", invoiceIds)
            .order("payment_date", { ascending: false });

        if (payError) throw payError;
        allPayments = pays ?? [];
    }

    // مپ + محاسبه بدهی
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
