// lib/services/profile-service.js
import "server-only";
import { cache } from "react";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";
import { applyContractFilter } from "@/_lib/contractFilter";

const LIST_COLUMNS =
    "id, first_name, last_name, phone, job_title, role, is_active, avatar_url, created_at, contract_start_date, contract_end_date";

// ─────────────────────────────────────────────
// Query ها
// ─────────────────────────────────────────────

export async function getUsers({
    page = 1,
    limit = 10,
    contractFilter = null,
}) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    let query = supabase
        .from("profiles")
        .select(LIST_COLUMNS, { count: "exact" });

    query = applyContractFilter(query, contractFilter);

    const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

    throwIfError(error, "getUsers");

    const total = count ?? 0;
    return {
        users: data ?? [],
        total,
        totalPages: Math.ceil(total / limit),
        page: safePage,
    };
}

export const getProfile = cache(async (userId) => {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("profiles")
        .select(
            "role, first_name, last_name, is_active, avatar_url, contract_end_date",
        )
        .eq("id", userId)
        .single();

    throwIfError(error, "getProfile");
    return data;
});

export async function getAdminBadges() {
    const supabase = await getSupabase();

    const [reviewsCount, ticketsCount] = await Promise.all([
        supabase
            .from("reviews")
            .select("*", { count: "exact", head: true })
            .eq("status", "pending"),
        supabase
            .from("tickets")
            .select("*", { count: "exact", head: true })
            .eq("status", "open"),
    ]);

    return {
        pendingReviews: reviewsCount.count ?? 0,
        openTickets: ticketsCount.count ?? 0,
    };
}

// ─────────────────────────────────────────────
// Mutation ها (برای Server Actions)
// ─────────────────────────────────────────────

export async function toggleUserActive(userId, currentIsActive) {
    const supabase = await getSupabase();
    const { error } = await supabase
        .from("profiles")
        .update({ is_active: !currentIsActive })
        .eq("id", userId);

    throwIfError(error, "toggleUserActive");
}

export async function deleteProfile(userId) {
    const supabase = await getSupabase();
    const { error } = await supabase.from("profiles").delete().eq("id", userId);

    throwIfError(error, "deleteProfile");
}

/**
 * دریافت اطلاعات کامل یک کاربر (برای modals)
 * از select("*") استفاده می‌کند چون UserDetailsModal همه فیلدها را می‌خواهد
 */
export async function getUserFullDetails(userId) {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

    throwIfError(error, "getUserFullDetails");
    return data;
}

// lib/services/profile-service.js  (ادامه فایل)

/**
 * دریافت پروفایل کامل کاربر جاری (برای ProfileCard)
 * از select("*") استفاده می‌کند چون ProfileCard همه فیلدها را می‌خواهد
 * cache شده: در همان request فقط یک بار اجرا می‌شود
 */
export const getCurrentProfile = cache(async () => {
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    throwIfError(error, "getCurrentProfile");
    return data;
});

// ─────────────────────────────────────────────
// Mutation های پروفایل (برای Server Actions)
// ─────────────────────────────────────────────

/**
 * آپدیت فیلدهای پروفایل (برای EditProfileForm)
 */
export async function updateProfile(userId, data) {
    const supabase = await getSupabase();

    const { error } = await supabase
        .from("profiles")
        .update(data)
        .eq("id", userId);

    throwIfError(error, "updateProfile");
}

/**
 * آپدیت فقط avatar_url (برای upload/delete avatar)
 */
export async function updateAvatarUrl(userId, url) {
    const supabase = await getSupabase();

    const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: url })
        .eq("id", userId);

    throwIfError(error, "updateAvatarUrl");
}