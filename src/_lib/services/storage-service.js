// lib/services/storage-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

const AVATAR_BUCKET = "avatars";

/**
 * آپلود آواتار و برگرداندن URL عمومی
 * @param {string} userId
 * @param {File} file
 * @returns {Promise<string>} publicUrl
 */
export async function uploadAvatar(userId, file) {
    const supabase = await getSupabase();

    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    // ۱. آپلود
    const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(filePath, file, { upsert: true });

    throwIfError(uploadError, "uploadAvatar (storage)");

    // ۲. URL عمومی
    const {
        data: { publicUrl },
    } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);

    return publicUrl;
}

/**
 * حذف فایل آواتار از storage
 * @param {string} userId
 * @param {string} avatarUrl
 */
export async function removeAvatarFile(userId, avatarUrl) {
    const supabase = await getSupabase();

    let filePath = null;
    const bucketUrl = `/storage/v1/object/public/${AVATAR_BUCKET}/`;

    if (avatarUrl.includes(bucketUrl)) {
        filePath = avatarUrl.split(bucketUrl)[1];
    } else {
        // حدس از انتهای URL
        const parts = avatarUrl.split("/");
        const fileName = parts[parts.length - 1];
        const urlUserId = parts[parts.length - 2];
        filePath = `${urlUserId}/${fileName}`;
    }

    // امنیت: مسیر باید با userId شروع شود
    if (!filePath || !filePath.startsWith(userId)) {
        throw new Error("لینک عکس معتبر نیست.");
    }

    const { error } = await supabase.storage
        .from(AVATAR_BUCKET)
        .remove([filePath]);

    // اگر خطا داد، فقط لاگ کن (مثل نسخه قبلی)
    if (error) {
        console.error("DELETE STORAGE ERROR >>>", error);
    }
}
