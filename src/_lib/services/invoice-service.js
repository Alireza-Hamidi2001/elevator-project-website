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
// lib/services/invoice-service.js — جایگزین getUserFinancialSummary

// lib/services/invoice-service.js — جایگزین getUserFinancialSummary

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

    const invoicesWithPayments = (invoices || []).map((inv) => ({
        ...inv,
        payments: allPayments.filter((p) => p.invoice_id === inv.id),
    }));

    let invoicesDebt = 0;
    for (const inv of invoicesWithPayments) {
        const paid = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount),
            0,
        );
        invoicesDebt += Number(inv.grand_total) - paid;
    }

    // ۳. قراردادهای active
    const { data: contracts, error: cErr } = await supabase
        .from("contracts")
        .select(
            "id, contract_number, total_amount, start_date, end_date, status",
        )
        .eq("user_id", userId)
        .eq("status", "active")
        .order("created_at", { ascending: false });
    throwIfError(cErr, "getUserFinancialSummary (contracts)");

    const contractsDebt = (contracts || []).reduce(
        (s, c) => s + Number(c.total_amount || 0),
        0,
    );

    // ۴. پیش‌فاکتورهای approved
    const { data: proformas, error: pErr } = await supabase
        .from("proformas")
        .select("id, title, amount, contract_id, status, created_at")
        .eq("user_id", userId)
        .eq("status", "approved")
        .order("created_at", { ascending: false });
    throwIfError(pErr, "getUserFinancialSummary (proformas)");

    const proformasDebt = (proformas || []).reduce(
        (s, p) => s + Number(p.amount || 0),
        0,
    );

    // ۵. جمع پرداختی‌ها
    const totalPaid = allPayments.reduce(
        (s, p) => s + Number(p.amount || 0),
        0,
    );

    // ۶. بدهی کل = قراردادهای active + پیش‌فاکتورهای approved
    const totalDebt = contractsDebt + proformasDebt;

    return {
        invoices: invoicesWithPayments,
        payments: allPayments,
        contracts: contracts ?? [],
        proformas: proformas ?? [],
        totalDebt,
        totalPaid,
        balance: totalDebt - totalPaid,
        breakdown: {
            invoicesDebt,
            contractsDebt,
            proformasDebt,
        },
    };
}