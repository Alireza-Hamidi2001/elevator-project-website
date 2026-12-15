// lib/services/profile-service.js
import "server-only";
import { cache } from "react";
import { getSupabase, getPaginationRange, throwIfError } from "./_shared";
import { applyContractFilter } from "@/_lib/contractFilter";

const LIST_COLUMNS =
    "id, first_name, last_name, phone,national_id, job_title, role, is_active, avatar_url, created_at, contract_start_date, contract_end_date";

// lib/services/profile-service.js — جایگزین getUsers

// lib/services/profile-service.js — getUsers با فیلتر قرارداد درست

export async function getUsers({
    page = 1,
    limit = 10,
    contractFilter = null,
    excludeAdmins = false,
}) {
    const supabase = await getSupabase();
    const { page: safePage, from, to } = getPaginationRange(page, limit);

    // ۱. اول کاربران رو بگیر
    let q = supabase.from("profiles").select(LIST_COLUMNS, { count: "exact" });

    if (excludeAdmins) {
        q = q.neq("role", "admin");
    }

    const { data: users, error, count } = await q
        .order("created_at", { ascending: false })
        .range(from, to);

    throwIfError(error, "getUsers");

    // ۲. آخرین قرارداد هر کاربر
    const userIds = (users ?? []).map((u) => u.id);
    const contractsByUser = {};
    if (userIds.length > 0) {
        const { data: contracts } = await supabase
            .from("contracts")
            .select("id, user_id, contract_number, status, start_date, end_date, created_at")
            .in("user_id", userIds)
            .order("created_at", { ascending: false });

        const priority = { active: 1, draft: 2, expired: 3, cancelled: 4 };
        for (const c of contracts ?? []) {
            const prev = contractsByUser[c.user_id];
            if (!prev || (priority[c.status] ?? 9) < (priority[prev.status] ?? 9)) {
                contractsByUser[c.user_id] = c;
            }
        }
    }

    let enriched = (users ?? []).map((u) => ({
        ...u,
        latest_contract: contractsByUser[u.id] || null,
    }));

    // ۳. فیلتر بر اساس قرارداد (اگه active)
    if (contractFilter) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const warning = new Date(today);
        warning.setDate(warning.getDate() + 15);

        enriched = enriched.filter((u) => {
            const c = u.latest_contract;
            if (!c || c.status !== "active") return false;
            const end = new Date(c.end_date).getTime();
            if (contractFilter === "expired") return end < today.getTime();
            if (contractFilter === "warning") return end >= today.getTime() && end <= warning.getTime();
            if (contractFilter === "ok") return end > warning.getTime();
            return true;
        });
    }

    return {
        users: enriched,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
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