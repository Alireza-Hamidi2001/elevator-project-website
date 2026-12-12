// lib/services/_shared.js
import "server-only";
import { cache } from "react";
import { createClient } from "@/_lib/supabase/server";

// ساخت کلاینت Supabase به صورت cached در هر request
export const getSupabase = cache(async () => {
    return await createClient();
});

// محاسبه range صفحه‌بندی
export function getPaginationRange(page = 1, limit = 10) {
    const safePage = Math.max(1, Number(page) || 1);
    const from = (safePage - 1) * limit;
    return { page: safePage, from, to: from + limit - 1 };
}

// خطای استاندارد
export function throwIfError(error, context = "") {
    if (error) {
        console.error(`[Service Error] ${context}:`, error);
        throw new Error(error.message || "خطای دیتابیس");
    }
}
