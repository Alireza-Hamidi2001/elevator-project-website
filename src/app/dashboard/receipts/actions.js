// app/dashboard/receipts/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { createReceiptRpc } from "@/_lib/services/receipt-service";
import {
    RECEIPT_METHODS,
    RECEIPT_MANAGER_ROLES,
    formatRial,
} from "@/_lib/receipt";

const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_NOTE = 500;
const MAX_DIGITS = 15;

function fail(message, fieldErrors = {}) {
    return { status: "error", message, fieldErrors };
}

function todayInTehran() {
    // en-CA → YYYY-MM-DD
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Tehran",
    }).format(new Date());
}

function isRealDate(value) {
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
    );
}

/**
 * useActionState-compatible: (prevState, formData) → state
 * state = { status: "idle" | "error" | "success", message, fieldErrors }
 */
export async function createReceiptAction(_prevState, formData) {
    // ── ۱) دسترسی (لایه‌ی دفاعی؛ دیتابیس هم دوباره بررسی می‌کند) ──
    const profile = await getCurrentProfile();
    if (
        !profile ||
        profile.is_active === false ||
        !RECEIPT_MANAGER_ROLES.includes(profile.role)
    ) {
        return fail("شما اجازه‌ی ثبت وصولی را ندارید.");
    }

    // ── ۲) اعتبارسنجی ورودی ──
    const contractId = String(formData.get("contract_id") ?? "");
    const amountRaw = String(formData.get("amount") ?? "");
    const method = String(formData.get("method") ?? "");
    const dateRaw = String(formData.get("payment_date") ?? "").trim();
    const note = String(formData.get("note") ?? "").trim();

    const fieldErrors = {};

    if (!UUID_RE.test(contractId)) {
        fieldErrors.contract_id = "قرارداد را انتخاب کنید.";
    }

    const amount = /^\d{1,15}$/.test(amountRaw) ? Number(amountRaw) : NaN;
    if (!Number.isSafeInteger(amount) || amount <= 0) {
        fieldErrors.amount =
            amountRaw.length > MAX_DIGITS
                ? "مبلغ بیش از حد بزرگ است."
                : "مبلغ وصولی را به ریال و بیشتر از صفر وارد کنید.";
    }

    if (!RECEIPT_METHODS.includes(method)) {
        fieldErrors.method = "روش پرداخت را انتخاب کنید.";
    }

    // تاریخ اختیاری: خالی یا امروز = همین لحظه (now() در دیتابیس)
    let paymentDate = null;
    if (dateRaw) {
        if (!DATE_RE.test(dateRaw) || !isRealDate(dateRaw)) {
            fieldErrors.payment_date = "تاریخ معتبر نیست.";
        } else if (dateRaw > todayInTehran()) {
            fieldErrors.payment_date = "تاریخ پرداخت نمی‌تواند در آینده باشد.";
        } else if (dateRaw < todayInTehran()) {
            // ظهر تهران؛ ایران ساعت تابستانی ندارد و آفست ثابت +03:30 است
            paymentDate = `${dateRaw}T12:00:00+03:30`;
        }
    }

    if (note.length > MAX_NOTE) {
        fieldErrors.note = `توضیحات حداکثر ${MAX_NOTE.toLocaleString(
            "fa-IR",
        )} کاراکتر باشد.`;
    }

    if (Object.keys(fieldErrors).length > 0) {
        return fail("لطفا خطاهای فرم را برطرف کنید.", fieldErrors);
    }

    // ── ۳) ثبت اتمیک در دیتابیس (بررسی مانده + قفل قرارداد) ──
    const result = await createReceiptRpc({
        contractId,
        amount,
        method,
        paymentDate,
        note: note || null,
    });

    if (!result.ok) {
        console.error("createReceiptAction:", result.code, result.message);

        if (result.code === "42501") {
            return fail("شما اجازه‌ی ثبت وصولی را ندارید.");
        }
        // پیام‌های فارسی خود تابع دیتابیس (مانده، وضعیت قرارداد، ...)
        if (result.code === "22023") {
            return fail(result.message);
        }
        return fail("ثبت وصولی با خطا مواجه شد. دوباره تلاش کنید.");
    }

    // ── ۴) باطل کردن کش (سرور + کش ناوبری کلاینت) ──
    revalidatePath("/dashboard/receipts");
    revalidatePath("/dashboard/receipts/new");
    revalidatePath("/dashboard/contracts");

    return {
        status: "success",
        message: `وصولی ${formatRial(amount)} ثبت شد. مانده‌ی جدید: ${formatRial(
            result.newBalance,
        )}`,
        fieldErrors: {},
    };
}
