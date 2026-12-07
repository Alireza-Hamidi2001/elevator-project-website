// app/dashboard/admin/reviews/ReviewList.jsx
import Accordion from "@/app/components/Accordion";
import PersianNumber from "@/app/components/PersianNumber";
import { createClient } from "@/lib/supabase/server";
import {
    FaPhoneAlt,
    FaRegCalendarAlt,
    FaRegClock,
    FaRegComments,
    FaRegStar,
    FaStar,
} from "react-icons/fa";
import Pagination from "./Pagination";
import ReviewActions from "./ReviewActions";
import Image from "next/image";

// تابع فرمت تاریخ شمسی (فقط روز)
function formatDay(dateString) {
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(dateString));
}

// تابع فرمت ساعت (فقط ساعت و دقیقه)
function formatTime(dateString) {
    return new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(dateString));
}

const STATUS_MAP = {
    approved: {
        label: "تأیید شده",
        classes:
            "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300",
        stripe: "bg-emerald-600/80 border border-emerald-600",
    },
    rejected: {
        label: "رد شده",
        classes:
            "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300",
        stripe: "bg-rose-500/80 border border-rose-600",
    },
    pending: {
        label: "در انتظار",
        classes:
            "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300",
        stripe: "bg-amber-500/80 border border-amber-600",
    },
};

export default async function ReviewList({ searchParams }) {
    const supabase = await createClient();
    const statusFilter = searchParams?.status || "pending";
    const page = Number(searchParams?.page) || 1;
    const limit = 10;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
        .from("reviews")
        .select(
            `
            *,
            profiles:user_id (
                first_name,
                last_name,
                phone,
                avatar_url
            )
        `,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

    // اعمال فیلتر
    if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
    }

    const { data: reviews, count, error } = await query;

    if (error) {
        console.error("Reviews Fetch Error:", error);
        return <div className="p-6 text-red-500">خطا در دریافت نظرات.</div>;
    }

    const totalPages = Math.ceil((count || 0) / limit);

    return (
        <div className="space-y-3 sm:space-y-4">
            {reviews?.map((review) => {
                const status = STATUS_MAP[review.status] || STATUS_MAP.pending;
                const senderName = `${review.profiles?.first_name ?? ""} ${
                    review.profiles?.last_name ?? ""
                }`.trim();
                const phone = review.profiles?.phone;
                const initial = review.profiles?.first_name?.charAt(0) || "?";

                return (
                    <Accordion
                        key={review.id}
                        summary={
                            <>
                                <span
                                    aria-hidden="true"
                                    className={`absolute inset-y-0 start-0 w-0.5 ${status.stripe}`}
                                />

                                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/50 bg-sky-100 font-bold text-sky-700 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300">
                                    {review.profiles?.avatar_url ? (
                                        <Image
                                            src={review.profiles.avatar_url}
                                            alt={senderName}    
                                            className="h-fit w-fit object-cover"
                                            fill
                                        />
                                    ) : (
                                        <span className="text-base">
                                            {initial}
                                        </span>
                                    )}
                                </span>

                                <span className="block min-w-0">
                                    <span className="flex items-center gap-2 truncate text-base text-night-900 dark:text-cream-50">
                                        {senderName}
                                    </span>
                                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-night-700/70 dark:text-cream-50/60">
                                        <FaRegComments className="shrink-0" />
                                        <span className="truncate">
                                            نظر کاربر
                                        </span>
                                    </span>
                                </span>

                                <span className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium ${status.classes}`}
                                    >
                                        {status.label}
                                    </span>

                                    <span className="flex flex-col gap-1 text-[11px] text-night-700/70 dark:text-cream-50/60">
                                        <span className="inline-flex items-center gap-1.5">
                                            <FaRegCalendarAlt className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                            {formatDay(review.created_at)}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <FaRegClock className="shrink-0 text-night-700/50 dark:text-cream-50/40" />
                                            {formatTime(review.created_at)}
                                        </span>
                                    </span>
                                </span>
                            </>
                        }
                    >
                        <div>
                            {/* نوار اطلاعات: امتیاز و تلفن */}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-amber-800/10 px-4 py-3 text-xs text-night-700/80 sm:px-5 dark:bg-night-900/30 dark:text-cream-50/70">
                                <span
                                    className="inline-flex items-center gap-1"
                                    dir="ltr"
                                >
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star}>
                                            {review.rating >= star ? (
                                                <FaStar className="h-4 w-4 text-amber-400" />
                                            ) : (
                                                <FaRegStar className="h-4 w-4 text-night-700/20 dark:text-cream-50/20" />
                                            )}
                                        </span>
                                    ))}
                                </span>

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
                            </div>

                            {/* متن نظر */}
                            <div className="bg-amber-800/10 px-4 py-4 sm:px-5 dark:bg-night-900/50">
                                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-night-900 dark:text-cream-50">
                                    {review.body}
                                </p>
                            </div>

                            {/* فوتر: دکمه‌های عملیات */}
                            <div className="flex justify-end border-t border-cream-300 px-4 py-3 sm:px-5 dark:border-night-700">
                                <ReviewActions
                                    reviewId={review.id}
                                    currentStatus={review.status}
                                />
                            </div>
                        </div>
                    </Accordion>
                );
            })}

            {(!reviews || reviews.length === 0) && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50 border border-cream-200/90 dark:border-white/20">
                        <FaRegComments />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ نظری با این وضعیت یافت نشد.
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
