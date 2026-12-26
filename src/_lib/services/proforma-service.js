// lib/services/proforma-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

// lib/services/proforma-service.js — جایگزین getProformas

// lib/services/proforma-service.js

export async function getProformas({
    page = 1,
    limit = 10,
    status = null,
    userId = null,
    contractId = null,
    q = null,
} = {}) {
    const supabase = await getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
        .from("proformas")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone),
             contracts:contract_id(contract_number, service_level, status, address),
             proforma_items(*)`,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

    if (status) query = query.eq("status", status);
    if (userId) query = query.eq("user_id", userId);
    if (contractId) query = query.eq("contract_id", contractId);

    const { data, count, error } = await query;
    throwIfError(error, "getProformas");

    let proformas = data ?? [];
    if (q) {
        const ql = q.toLowerCase();
        proformas = proformas.filter((p) => {
            const fullName =
                `${p.profiles?.first_name ?? ""} ${
                    p.profiles?.last_name ?? ""
                }`.toLowerCase();
            const title = String(p.title ?? "").toLowerCase();
            const num = String(p.proforma_number ?? "").toLowerCase();
            const cnum = String(
                p.contracts?.contract_number ?? "",
            ).toLowerCase();
            return (
                fullName.includes(ql) ||
                title.includes(ql) ||
                num.includes(ql) ||
                cnum.includes(ql)
            );
        });
    }

    return {
        proformas,
        total: q ? proformas.length : count ?? 0,
        totalPages: q
            ? Math.ceil(proformas.length / limit)
            : Math.ceil((count ?? 0) / limit),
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
