// lib/services/profile-service.js
import "server-only";
import { cache } from "react";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";
import { applyContractFilter } from "@/_lib/contractFilter";

const LIST_COLUMNS =
    "id, first_name, last_name, phone,national_id, job_title, role, is_active, avatar_url, created_at, contract_start_date, contract_end_date";

// ─────────────────────────────────────────────
// Query ها
// ─────────────────────────────────────────────

export async function getUsers({
    page = 1,
    limit = 10,
    contractFilter = null,
    excludeAdmins = false, // 👈 پارامتر جدید
}) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    let query = supabase
        .from("profiles")
        .select(LIST_COLUMNS, { count: "exact" });

    query = applyContractFilter(query, contractFilter);

    // 👈 اگر excludeAdmins true بود، adminها را فیلتر کن
    if (excludeAdmins) {
        query = query.neq("role", "admin");
    }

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
        .maybeSingle();

    if (error) {
        console.error("[Service Error] getCurrentProfile:", error);
        return null;
    }
    return data;
});

export async function updateProfile(userId, data) {
    const supabase = await getSupabase();

    const { error } = await supabase
        .from("profiles")
        .update(data)
        .eq("id", userId);

    throwIfError(error, "updateProfile");
}

export async function updateAvatarUrl(userId, url) {
    const supabase = await getSupabase();

    const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: url })
        .eq("id", userId);

    throwIfError(error, "updateAvatarUrl");
}

export const getCurrentUserRole = cache(async () => {
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        console.error("[Service Error] getCurrentUserRole:", error);
        return null;
    }
    return data?.role ?? null;
});


// اضافه به lib/services/profile-service.js

export async function getUserBadges(userId) {
    if (!userId) return { pendingContracts: 0, pendingProformas: 0 };
    const supabase = await getSupabase();
    const [contractsCount, proformasCount] = await Promise.all([
        supabase
            .from("contracts")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("status", "draft"),
        supabase
            .from("proformas")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("status", "pending"),
    ]);
    return {
        pendingContracts: contractsCount.count ?? 0,
        pendingProformas: proformasCount.count ?? 0,
    };
}