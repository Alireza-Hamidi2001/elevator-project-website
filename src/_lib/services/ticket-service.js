// lib/services/ticket-service.js
import "server-only";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";

const TICKET_WITH_DETAILS_SELECT = `
    *,
    profiles (first_name, last_name, avatar_url, phone),
    ticket_messages (
        id,
        body,
        created_at,
        sender_id
    )
`;

/**
 * لیست تیکت‌ها با فیلتر status + category و صفحه‌بندی
 */
export async function getTickets({
    page = 1,
    limit = 5,
    status = "all",
    category = "all",
}) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    let query = supabase
        .from("tickets")
        .select(TICKET_WITH_DETAILS_SELECT, { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

    if (status !== "all") query = query.eq("status", status);
    if (category !== "all") query = query.eq("category", category);

    const { data, error, count } = await query;

    throwIfError(error, "getTickets");

    const total = count ?? 0;
    return {
        tickets: data ?? [],
        total,
        totalPages: Math.ceil(total / limit),
        page: safePage,
    };
}

/**
 * پاسخ به تیکت + بستن آن
 * (پیام جدید در ticket_messages + تغییر وضعیت tickets به closed)
 */
export async function replyToTicket({ ticketId, senderId, body }) {
    const supabase = await getSupabase();

    // ۱. درج پیام
    const { error: msgError } = await supabase.from("ticket_messages").insert({
        ticket_id: ticketId,
        sender_id: senderId,
        body,
    });

    throwIfError(msgError, "replyToTicket (insert message)");

    // ۲. بستن تیکت
    const { error: updError } = await supabase
        .from("tickets")
        .update({
            status: "closed",
            updated_at: new Date().toISOString(),
        })
        .eq("id", ticketId);

    throwIfError(updError, "replyToTicket (close ticket)");
}
