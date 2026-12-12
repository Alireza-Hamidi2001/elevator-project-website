// lib/services/payment-service.client.js
// ⚠️ این فایل در کلاینت استفاده می‌شود — server-only نگذار

import { createClient } from "@/_lib/supabase/client";

/**
 * ثبت پرداخت جدید (کلاینت)
 * - created_by را از session جاری می‌گیرد (اگر لاگین باشد)
 * - paymentDate باید ISO string باشد
 */
export async function createPaymentClient({
    invoiceId,
    amount,
    method,
    note,
    paymentDate,
}) {
    const supabase = createClient();

    // گرفتن user جاری برای ست کردن created_by
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("payments").insert({
        invoice_id: invoiceId,
        amount,
        method,
        note,
        payment_date: paymentDate,
        created_by: user?.id ?? null,
    });

    if (error) throw error;
}
