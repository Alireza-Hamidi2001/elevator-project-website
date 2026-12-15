// app/dashboard/admin/ticketInbox/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/_lib/services/_shared";
import { getProfile } from "@/_lib/services/profile-service";
import { replyToTicket } from "@/_lib/services/ticket-service";

export async function replyToTicketAction(prevState, formData) {
    const ticketId = formData.get("ticketId")?.toString();
    const message = formData.get("message")?.toString().trim();

    // ۱. اعتبارسنجی ورودی
    if (!ticketId) {
        return {
            ok: false,
            message: "شناسه تیکت نامعتبر است.",
            ts: Date.now(),
        };
    }

    if (!message || message.length < 2) {
        return {
            ok: false,
            message: "متن پاسخ بسیار کوتاه است.",
            ts: Date.now(),
        };
    }

    // ۲. احراز هویت + بررسی ادمین
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { ok: false, message: "دسترسی غیرمجاز.", ts: Date.now() };
    }

    const profile = await getProfile(user.id);
    if (profile?.role !== "admin" || !profile.is_active) {
        return {
            ok: false,
            message: "شما دسترسی به این عملیات را ندارید.",
            ts: Date.now(),
        };
    }

    // ۳. ثبت پاسخ + بستن تیکت (از سرویس)
    try {
        await replyToTicket({
            ticketId,
            senderId: user.id,
            body: message,
        });
    } catch (e) {
        console.error("REPLY TICKET ERROR >>>", e);
        return {
            ok: false,
            message: "خطا در ثبت پاسخ. دوباره تلاش کنید.",
            ts: Date.now(),
        };
    }

    // ۴. آپدیت کش
    revalidatePath("/dashboard/admin/ticketInbox");
    revalidatePath("/dashboard/admin", "layout"); // برای badge سایدبار

    return {
        ok: true,
        message: "پاسخ با موفقیت ثبت و تیکت بسته شد.",
        ts: Date.now(),
    };
}
