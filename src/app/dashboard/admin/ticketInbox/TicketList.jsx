// app/dashboard/admin/ticketInbox/TicketList.jsx
import { createClient } from "@/lib/supabase/server";
import { almarai } from "@/app/_fonts/fonts";
import {
    FaCheckCircle,
    FaChevronDown,
    FaInbox,
    FaPhoneAlt,
    FaRegCalendarAlt,
    FaRegCircle,
    FaRegClock,
    FaRegCommentDots,
    FaRegComments,
    FaUser,
    FaUserShield,
} from "react-icons/fa";
import ReplyTicketButton from "./ReplyTicketButton";
import Pagination from "../reviews/Pagination";
import PersianNumber from "@/app/components/PersianNumber"; // 👈 اضافه شد

// تاریخ (روز) و ساعت به‌صورت جدا، تا زیر هم با آیکون نمایش داده شوند
function formatDay(dateString) {
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(dateString));
}

function formatTime(dateString) {
    return new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(dateString));
}

const STATUS_MAP = {
    open: {
        label: "باز",
        icon: <FaRegCircle className="text-xs" />,
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 rounded-sm",
        stripe: "bg-rose-500/80 border border-rose-600",
    },
    closed: {
        label: "بسته‌شده",
        icon: <FaCheckCircle className="text-xs" />,
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300 rounded-sm",
        stripe: "bg-emerald-600/80 border border-emerald-600",
    },
};

export default async function TicketList({ searchParams }) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const statusFilter = searchParams?.status || "all";
    const categoryFilter = searchParams?.category || "all";
    const page = Number(searchParams?.page) || 1;
    const limit = 5;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
        .from("tickets")
        .select(
            `
            *, 
            profiles (first_name, last_name, avatar_url, phone), 
            ticket_messages (
                id,
                body,
                created_at,
                sender_id
            )
        `,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

    // اعمال فیلترها
    if (statusFilter !== "all") query = query.eq("status", statusFilter);
    if (categoryFilter !== "all") query = query.eq("category", categoryFilter);

    const { data: tickets, count, error } = await query;

    if (error) {
        console.error("TICKETS FETCH ERROR", error);
        return <div className="p-6 text-red-500">خطا در دریافت تیکت‌ها.</div>;
    }

    const totalPages = Math.ceil((count || 0) / limit);

    return (
        <div className="space-y-3 sm:space-y-4">
            {tickets?.map((ticket) => {
                const status = STATUS_MAP[ticket.status] || STATUS_MAP.open;
                const senderName = `${ticket.profiles?.first_name ?? ""} ${
                    ticket.profiles?.last_name ?? ""
                }`.trim();
                const phone = ticket.profiles?.phone;
                const initial = ticket.profiles?.first_name?.charAt(0) || "?";

                // مرتب‌سازی پیام‌ها از قدیمی به جدید
                const messages = (ticket.ticket_messages || []).sort(
                    (a, b) => new Date(a.created_at) - new Date(b.created_at),
                );

                return (
                    <details
                        key={ticket.id}
                        dir="rtl"
                        className="group overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800"
                    >
                        {/* ───── هدر: همیشه نمایش داده می‌شود، با کلیک چت باز می‌شود ───── */}
                        <summary className="relative grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 transition-colors  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/60 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5  [&::-webkit-details-marker]:hidden">
                            {/* نوار رنگی وضعیت */}
                            <span
                                aria-hidden="true"
                                className={`absolute inset-y-0 start-0 w-0.5 ${status.stripe}`}
                            />

                            {/* آواتار */}
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300 border border-sky-700/50">
                                {ticket.profiles?.avatar_url ? (
                                    <img
                                        src={ticket.profiles.avatar_url}
                                        alt="آواتار"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="text-base">{initial}</span>
                                )}
                            </span>

                            {/* نام و موضوع */}
                            <span className="block min-w-0">
                                <span className="block truncate text-base font-semibold text-night-900 dark:text-cream-50">
                                    {senderName}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-night-700/70 dark:text-cream-50/60">
                                    <FaRegCommentDots className="shrink-0" />
                                    <span className="truncate">
                                        {ticket.subject}
                                    </span>
                                </span>
                            </span>

                            {/* وضعیت + تاریخ و ساعت (در موبایل می‌رود ردیف دوم) */}
                            <span className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${status.classes}`}
                                >
                                    {status.icon} {status.label}
                                </span>

                                <span className="flex flex-col gap-1 text-[11px] text-night-700/70 dark:text-cream-50/60">
                                    <span className="inline-flex items-center gap-1.5">
                                        <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                        {formatDay(ticket.created_at)}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <FaRegClock className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                        {formatTime(ticket.created_at)}
                                    </span>
                                </span>
                            </span>

                            {/* فلش */}
                            <span className="border border-amber-800/30 flex h-8 w-8 items-center justify-center rounded-full bg-amber-800/15 text-night-700/70 dark:bg-night-700 dark:text-cream-50/70">
                                <FaChevronDown className="text-xs transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
                            </span>
                        </summary>

                        {/* ───── بخش بازشونده ───── */}
                        <div className="border-t border-cream-300 dark:border-night-700">
                            {/* موضوع و اطلاعات تماس */}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-amber-800/10 px-4 py-3 text-xs text-night-700/80 sm:px-5 dark:bg-night-900/30 dark:text-cream-50/70">
                                <h3
                                    className={`${almarai.className} text-sm font-bold text-night-900 dark:text-cream-50`}
                                >
                                    {ticket.subject}
                                </h3>

                                {/* 👈 شماره تلفن کاربر */}
                                <span className="inline-flex items-center gap-1.5">
                                    <FaPhoneAlt className="text-[11px]" />
                                    {phone ? (
                                        <a
                                            href={`tel:${phone}`}
                                            dir="ltr"
                                            className="hover:underline"
                                        >
                                            <PersianNumber value={phone} />
                                        </a>
                                    ) : (
                                        <span>
                                            خطا در نمایش شماره همراه کاربر.
                                        </span>
                                    )}
                                </span>

                                <span className="inline-flex items-center gap-1.5">
                                    <FaRegComments />
                                    {messages.length.toLocaleString(
                                        "fa-IR",
                                    )}{" "}
                                    پیام
                                </span>
                            </div>

                            {/* مکالمه (Thread) به سبک تلگرام */}
                            <div className="flex flex-col gap-1 bg-amber-800/10 px-3 py-4 sm:px-5 dark:bg-night-900/50">
                                {messages.map((msg, i) => {
                                    const isAdminMessage =
                                        msg.sender_id === user.id;

                                    const prev = messages[i - 1];
                                    const next = messages[i + 1];
                                    const day = formatDay(msg.created_at);

                                    const newDay =
                                        !prev ||
                                        formatDay(prev.created_at) !== day;
                                    const firstInGroup =
                                        newDay ||
                                        (prev.sender_id === user.id) !==
                                            isAdminMessage;
                                    const lastInGroup =
                                        !next ||
                                        (next.sender_id === user.id) !==
                                            isAdminMessage ||
                                        formatDay(next.created_at) !== day;

                                    return (
                                        <div
                                            key={msg.id}
                                            className="contents"
                                        >
                                            {/* جداکننده‌ی روز */}
                                            {newDay && (
                                                <div className="my-2 flex justify-center">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3 py-1 text-[11px] text-night-700/80 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/70">
                                                        <FaRegCalendarAlt />
                                                        {day}
                                                    </span>
                                                </div>
                                            )}

                                            {/* مدیر سمت راست، کاربر سمت چپ (مثل تلگرام) */}
                                            <div
                                                className={`flex max-w-[88%] flex-col sm:max-w-[75%] ${
                                                    isAdminMessage
                                                        ? "self-start"
                                                        : "self-end"
                                                } ${
                                                    firstInGroup && !newDay
                                                        ? "mt-2"
                                                        : ""
                                                }`}
                                            >
                                                {/* حباب پیام */}
                                                <div
                                                    className={`rounded-2xl border px-3 pb-1.5 pt-2 text-sm leading-7 text-night-900 dark:text-cream-50 ${
                                                        isAdminMessage
                                                            ? "border-sky-300/70 bg-sky-100 dark:border-sky-400/30 dark:bg-sky-500/15"
                                                            : "border-cream-300 bg-cream-50 dark:border-night-700 dark:bg-night-700"
                                                    } ${
                                                        lastInGroup
                                                            ? isAdminMessage
                                                                ? "rounded-br-md"
                                                                : "rounded-bl-md"
                                                            : ""
                                                    }`}
                                                >
                                                    {/* نام فرستنده */}
                                                    {firstInGroup && (
                                                        <span
                                                            className={`mb-0.5 flex items-center gap-1.5 text-xs font-semibold ${
                                                                isAdminMessage
                                                                    ? "text-sky-700 dark:text-sky-300"
                                                                    : "text-emerald-700 dark:text-emerald-400"
                                                            }`}
                                                        >
                                                            {isAdminMessage ? (
                                                                <>
                                                                    <FaUserShield />{" "}
                                                                    شما (مدیر)
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FaUser />{" "}
                                                                    {senderName}
                                                                </>
                                                            )}
                                                        </span>
                                                    )}

                                                    <p className="whitespace-pre-wrap break-words">
                                                        {msg.body}
                                                    </p>

                                                    {/* زمان ارسال */}
                                                    <span className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-night-700/60 dark:text-cream-50/50">
                                                        <FaRegClock className="text-[9px]" />
                                                        {formatTime(
                                                            msg.created_at,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* فوتر: دکمه پاسخ */}
                            <div className="flex justify-end border-t border-cream-300 px-4 py-3 sm:px-5 dark:border-night-700">
                                {ticket.status !== "closed" ? (
                                    <ReplyTicketButton
                                        ticket={{
                                            id: ticket.id,
                                            subject: ticket.subject,
                                            message:
                                                messages[messages.length - 1]
                                                    ?.body,
                                        }}
                                    />
                                ) : (
                                    <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                        <FaCheckCircle /> به این تیکت پاسخ داده
                                        شده است و بسته شده است
                                    </span>
                                )}
                            </div>
                        </div>
                    </details>
                );
            })}

            {(!tickets || tickets.length === 0) && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaInbox />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ تیکتی با این فیلتر یافت نشد.
                    </p>
                </div>
            )}

            <Pagination
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}
