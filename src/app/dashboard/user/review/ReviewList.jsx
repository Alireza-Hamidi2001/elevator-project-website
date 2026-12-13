// app/dashboard/user/review/ReviewList.jsx
import { estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/_lib/supabase/server";
import Link from "next/link";
import { FaRegStar } from "react-icons/fa";
import ReviewCard from "./ReviewCard";

export default async function ReviewList() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    // دریافت نظرات خود کاربر
    const { data: reviews, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        return (
            <div className="p-6 text-red-500 bg-red-50 dark:bg-red-900/20 rounded-sm">
                خطا در دریافت نظرات.
            </div>
        );
    }

    // حالت خالی بودن
    if (!reviews || reviews.length === 0) {
        return (
            <div
                className={`${estedad.className} flex flex-col items-center justify-center p-12 text-center rounded-sm border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-800 shadow-sm`}
            >
                <div className="w-16 h-16 rounded-full bg-sky-100 text-sky-700 border border-sky-700/50 flex items-center justify-center mb-4  dark:text-sky-700/50">
                    <FaRegStar className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-night-900 dark:text-cream-50 mb-2">
                    هنوز نظری ثبت نکرده‌اید
                </h3>
                <p className="text-sm text-night-700/60 dark:text-cream-50/60 mb-6 max-w-sm">
                    شما تاکنون هیچ نظری در مورد خدمات ما ثبت نکرده‌اید. اگر
                    تجربه‌ای دارید، خوشحال می‌شویم آن را با ما و سایر کاربران به
                    اشتراک بگذارید.
                </p>
                <Link
                    href="/dashboard/user/review/new"
                    className="px-6 py-2.5 bg-blue-800/20 hover:bg-blue-800/25 rounded-lg text-sm font-medium transition-all border border-blue-600 dark:border-blue-300/40 text-blue-700 dark:text-blue-300"
                >
                    ثبت اولین نظر
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            {reviews.map((review) => (
                <ReviewCard
                    key={review.id}
                    review={review}
                />
            ))}
        </div>
    );
}
