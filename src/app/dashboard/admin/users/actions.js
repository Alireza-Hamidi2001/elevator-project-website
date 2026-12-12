// app/dashboard/admin/users/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/_lib/services/_shared";
import {
    getProfile,
    toggleUserActive,
    getUserFullDetails,
} from "@/_lib/services/profile-service";

// ────────────────────────────────────────────────────────
// Helper: بررسی ادمین بودن + برگرداندن userId
// ────────────────────────────────────────────────────────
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

// ────────────────────────────────────────────────────────
// تغییر وضعیت فعال/غیرفعال
// ────────────────────────────────────────────────────────
export async function toggleUserStatusAction(userId, currentStatus) {
    const { error, userId: adminId } = await assertAdmin();
    if (error) return { error };

    // جلوگیری از تغییر وضعیت خود ادمین
    if (adminId === userId) {
        return { error: "شما نمی‌توانید وضعیت حساب خودتان را تغییر دهید." };
    }

    try {
        await toggleUserActive(userId, currentStatus);
    } catch (e) {
        console.error("TOGGLE STATUS ERROR >>>", e);
        return { error: "خطا در تغییر وضعیت کاربر" };
    }

    revalidatePath("/dashboard/admin/users");
    return { success: true };
}

// ────────────────────────────────────────────────────────
// دریافت اطلاعات کامل کاربر (On-Demand برای Modal)
// ────────────────────────────────────────────────────────
export async function fetchUserDetailsAction(userId) {
    const { error } = await assertAdmin();
    if (error) return { error };

    try {
        const profile = await getUserFullDetails(userId);
        return { success: true, profile };
    } catch (e) {
        console.error("FETCH USER DETAILS ERROR >>>", e);
        return { error: "خطا در دریافت اطلاعات کاربر." };
    }
}

// ────────────────────────────────────────────────────────
// حذف کامل کاربر (از auth.users + profiles با cascade)
// ────────────────────────────────────────────────────────
export async function deleteUserAction(userId) {
    const { error, userId: adminId } = await assertAdmin();
    if (error) return { error };

    if (adminId === userId) {
        return { error: "شما نمی‌توانید حساب خودتان را حذف کنید." };
    }

    // چک: کاربر هدف نباید ادمین باشد
    const targetProfile = await getProfile(userId);
    if (targetProfile?.role === "admin") {
        return { error: "امکان حذف حساب سایر مدیران وجود ندارد." };
    }

    // حذف از auth با admin client
    const { supabaseAdmin } = await import("@/_lib/supabase/admin");
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
        userId,
    );

    if (deleteError) {
        console.error("DELETE USER ERROR >>>", deleteError);
        return { error: "خطا در حذف کاربر از سیستم." };
    }

    revalidatePath("/dashboard/admin/users");
    return { success: true };
}
