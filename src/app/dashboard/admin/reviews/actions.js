// app/dashboard/admin/reviews/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/_lib/services/profile-service";
import {
    updateReviewStatus,
    deleteReview,
} from "@/_lib/services/review-service";
import { getSupabase } from "@/_lib/services/_shared";

async function assertAdmin() {
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "دسترسی غیرمجاز", userId: null };

    const profile = await getProfile(user.id);
    if (profile?.role !== "admin" || !profile.is_active) {
        return { error: "شما دسترسی به این عملیات را ندارید.", userId: null };
    }
    return { error: null, userId: user.id };
}

export async function updateReviewStatusAction(reviewId, newStatus) {
    const { error, userId } = await assertAdmin();
    if (error) return { error };

    try {
        await updateReviewStatus({
            reviewId,
            newStatus,
            adminId: userId,
        });
    } catch (e) {
        console.log("Update Review Error:", e);
        return { error: "خطا در تغییر وضعیت نظر" };
    }

    revalidatePath("/dashboard/admin/reviews");
    revalidatePath("/dashboard/admin", "layout"); // برای badge سایدبار
    return { success: true };
}

export async function deleteReviewAction(reviewId) {
    const { error } = await assertAdmin();
    if (error) return { error };

    try {
        await deleteReview(reviewId);
    } catch (e) {
        console.error("DELETE REVIEW ERROR >>>", e);
        return { error: "خطا در حذف نظر." };
    }

    revalidatePath("/dashboard/admin/reviews");
    revalidatePath("/");
    return { success: true };
}
