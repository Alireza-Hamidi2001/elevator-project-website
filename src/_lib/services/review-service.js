// lib/services/review-service.js
import "server-only";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";

const REVIEW_WITH_PROFILE_SELECT = `
    *,
    profiles:user_id (
        first_name,
        last_name,
        phone,
        avatar_url
    )
`;

/**
 * لیست نظرات با فیلتر وضعیت و صفحه‌بندی
 */
export async function getReviews({ page = 1, limit = 10, status = "pending" }) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    let query = supabase
        .from("reviews")
        .select(REVIEW_WITH_PROFILE_SELECT, { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

    if (status !== "all") {
        query = query.eq("status", status);
    }

    const { data, error, count } = await query;

    throwIfError(error, "getReviews");

    const total = count ?? 0;
    return {
        reviews: data ?? [],
        total,
        totalPages: Math.ceil(total / limit),
        page: safePage,
    };
}

/**
 * آپدیت وضعیت نظر (تأیید/رد) — برای Server Action
 */
export async function updateReviewStatus({ reviewId, newStatus, adminId }) {
    const supabase = await getSupabase();

    const { error } = await supabase
        .from("reviews")
        .update({
            status: newStatus,
            reviewed_by: adminId,
            reviewed_at: new Date().toISOString(),
        })
        .eq("id", reviewId);

    throwIfError(error, "updateReviewStatus");
}

/**
 * حذف نظر — برای Server Action
 */
export async function deleteReview(reviewId) {
    const supabase = await getSupabase();
    const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", reviewId);

    throwIfError(error, "deleteReview");
}
