// lib/services/proforma-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

export async function getProformas({
    page = 1,
    limit = 10,
    status = null,
    userId = null,
    contractId = null,
} = {}) {
    const supabase = await getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let q = supabase
        .from("proformas")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone),
             contracts:contract_id(contract_number, service_level, status)`,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

    if (status) q = q.eq("status", status);
    if (userId) q = q.eq("user_id", userId);
    if (contractId) q = q.eq("contract_id", contractId);

    const { data, count, error } = await q;
    throwIfError(error, "getProformas");
    return {
        proformas: data ?? [],
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
        page,
    };
}

export async function getProformaById(id) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("proformas")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone),
             contracts:contract_id(contract_number, service_level, status)`,
        )
        .eq("id", id)
        .single();
    throwIfError(error, "getProformaById");
    return data;
}

export async function getProformasByContract(contractId) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("proformas")
        .select(`*, profiles:user_id(first_name,last_name,phone)`)
        .eq("contract_id", contractId)
        .order("created_at", { ascending: false });
    throwIfError(error, "getProformasByContract");
    return data ?? [];
}

export async function createProforma(payload) {
    const supabase = await getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("proformas")
        .insert({
            ...payload,
            created_by: auth?.user?.id,
            status: payload.status || "pending",
        })
        .select("id")
        .single();
    throwIfError(error, "createProforma");
    return data.id;
}
