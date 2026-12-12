// app/dashboard/edit/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/_lib/services/_shared";
import {
    updateProfile,
    updateAvatarUrl,
} from "@/_lib/services/profile-service";
import {
    uploadAvatar,
    removeAvatarFile,
} from "@/_lib/services/storage-service";

// ────────────────────────────────────────────────────────
// Helper: احراز هویت
// ────────────────────────────────────────────────────────
async function requireUser() {
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    return user;
}

// ────────────────────────────────────────────────────────
// آپلود عکس
// ────────────────────────────────────────────────────────
export async function uploadAvatarAction(formData) {
    const file = formData.get("avatar");
    if (!file || file.size === 0) {
        return { error: "فایلی انتخاب نشده است." };
    }

    const user = await requireUser();
    if (!user) return { error: "دسترسی غیرمجاز." };

    try {
        // ۱. آپلود به storage
        const publicUrl = await uploadAvatar(user.id, file);

        // ۲. ذخیره URL در دیتابیس
        await updateAvatarUrl(user.id, publicUrl);

        revalidatePath("/dashboard/edit");
        revalidatePath("/dashboard");

        return { success: true, url: publicUrl };
    } catch (e) {
        console.error("UPLOAD AVATAR ERROR >>>", e);
        return { error: e.message || "خطا در آپلود عکس." };
    }
}

// ────────────────────────────────────────────────────────
// حذف عکس
// ────────────────────────────────────────────────────────
export async function deleteAvatarAction(avatarUrl) {
    if (!avatarUrl) return { error: "عکسی برای حذف وجود ندارد." };

    const user = await requireUser();
    if (!user) return { error: "دسترسی غیرمجاز." };

    try {
        // ۱. حذف از storage
        await removeAvatarFile(user.id, avatarUrl);

        // ۲. null کردن avatar_url
        await updateAvatarUrl(user.id, null);

        revalidatePath("/dashboard/edit");
        revalidatePath("/dashboard");

        return { success: true };
    } catch (e) {
        console.error("DELETE AVATAR ERROR >>>", e);
        return { error: e.message || "خطا در حذف لینک عکس." };
    }
}

// ────────────────────────────────────────────────────────
// آپدیت اطلاعات پروفایل
// ────────────────────────────────────────────────────────
export async function updateProfileAction(prevState, formData) {
    const firstName = formData.get("firstName")?.toString().trim();
    const lastName = formData.get("lastName")?.toString().trim();
    const gender = formData.get("gender")?.toString().trim();
    const nationalId = formData.get("nationalId")?.toString().trim();
    const jobTitle = formData.get("jobTitle")?.toString().trim() || null;
    const email = formData.get("email")?.toString().trim() || null;
    const address = formData.get("address")?.toString().trim() || null;

    // اعتبارسنجی
    const errors = {};
    if (!firstName) errors.firstName = "نام الزامی است.";
    if (!lastName) errors.lastName = "نام خانوادگی الزامی است.";
    if (!gender) errors.gender = "انتخاب جنسیت الزامی است.";
    if (!nationalId || nationalId.length !== 10)
        errors.nationalId = "کد ملی باید ۱۰ رقم باشد.";

    if (Object.keys(errors).length > 0) {
        return {
            ok: false,
            errors,
            message: "لطفاً خطاهای فرم را برطرف کنید.",
            ts: Date.now(),
        };
    }

    const user = await requireUser();
    if (!user) {
        return {
            ok: false,
            errors: {},
            message: "دسترسی غیرمجاز.",
            ts: Date.now(),
        };
    }

    try {
        await updateProfile(user.id, {
            first_name: firstName,
            last_name: lastName,
            gender: gender,
            national_id: nationalId,
            job_title: jobTitle,
            email: email,
            address: address,
        });
    } catch (e) {
        console.error("PROFILE UPDATE ERROR >>>", e);
        let msg = "خطا در ذخیره اطلاعات.";
        if (e.code === "23505" || e.message?.includes("duplicate"))
            msg = "کد ملی وارد شده تکراری است.";
        return { ok: false, errors: {}, message: msg, ts: Date.now() };
    }

    revalidatePath("/dashboard/edit");
    revalidatePath("/dashboard");

    return {
        ok: true,
        errors: {},
        message: "اطلاعات با موفقیت به‌روزرسانی شد.",
        ts: Date.now(),
    };
}
