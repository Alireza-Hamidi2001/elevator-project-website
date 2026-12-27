// lib/services/contract-service.js
import "server-only";
import { getSupabase, throwIfError } from "./_shared";

// ─── ساختار join کامل — مشترک بین getContracts و getContractsByUser ───
const CONTRACT_FULL_SELECT = `
    *,
    profiles:user_id(first_name,last_name,phone,national_id,address),
    contract_equipment(*),
    proformas(*, profiles:user_id(first_name,last_name,phone), proforma_items(*)),
    receipts(*, creator:created_by(first_name,last_name)),
    balance:contract_balance,
    paid:contract_paid,
    approved:contract_approved_proformas
`;

export async function getContracts({
    page = 1,
    limit = 10,
    status = null,
    userId = null,
    q = null,
} = {}) {
    const supabase = await getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
        .from("contracts")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone,national_id,address),
             contract_equipment(*),
             proformas(*, profiles:user_id(first_name,last_name,phone), proforma_items(*)),
             receipts(*, creator:created_by(first_name,last_name)),
             balance:contract_balance,
             paid:contract_paid,
             approved:contract_approved_proformas`,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .order("payment_date", {
            referencedTable: "receipts",
            ascending: false,
        })
        .order("created_at", { referencedTable: "proformas", ascending: false })
        .order("created_at", {
            referencedTable: "proformas.proforma_items",
            ascending: true,
        })
        .range(from, to);

    if (status) query = query.eq("status", status);
    if (userId) query = query.eq("user_id", userId);

    const { data, count, error } = await query;
    throwIfError(error, "getContracts");

    // فیلتر سرچ در JS (روی نام مشتری، شماره قرارداد، تلفن، کد ملی)
    let contracts = data ?? [];
    if (q) {
        const ql = q.toLowerCase();
        contracts = contracts.filter((c) => {
            const fullName = `${c.profiles?.first_name ?? ""} ${
                c.profiles?.last_name ?? ""
            }`.toLowerCase();
            const num = String(c.contract_number ?? "").toLowerCase();
            const phone = String(c.profiles?.phone ?? "").toLowerCase();
            const nid = String(c.profiles?.national_id ?? "").toLowerCase();
            return (
                fullName.includes(ql) ||
                num.includes(ql) ||
                phone.includes(ql) ||
                nid.includes(ql)
            );
        });
    }

    return {
        contracts,
        total: q ? contracts.length : count ?? 0,
        totalPages: q
            ? Math.ceil(contracts.length / limit)
            : Math.ceil((count ?? 0) / limit),
        page,
    };
}

export async function getContractsByUser(userId) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("contracts")
        .select(CONTRACT_FULL_SELECT)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("payment_date", {
            referencedTable: "receipts",
            ascending: false,
        })
        .order("created_at", {
            referencedTable: "proformas",
            ascending: false,
        })
        .order("created_at", {
            referencedTable: "proformas.proforma_items",
            ascending: true,
        });
    throwIfError(error, "getContractsByUser");
    return data ?? [];
}

export async function getContractById(id) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("contracts")
        .select(CONTRACT_FULL_SELECT)
        .eq("id", id)
        .single();
    throwIfError(error, "getContractById");
    return data;
}

export async function createContract(payload) {
    const supabase = await getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("contracts")
        .insert({ ...payload, created_by: auth?.user?.id })
        .select("id")
        .single();
    throwIfError(error, "createContract");
    return data.id;
}

export async function updateContract(id, payload) {
    const supabase = await getSupabase();
    const { error } = await supabase
        .from("contracts")
        .update(payload)
        .eq("id", id);
    throwIfError(error, "updateContract");
}

export async function deleteContract(id) {
    const supabase = await getSupabase();
    const { error } = await supabase.from("contracts").delete().eq("id", id);
    throwIfError(error, "deleteContract");
}

export async function searchUsers(query, signal) {
    const supabase = await getSupabase();
    const q = supabase
        .from("profiles")
        .select("id, first_name, last_name, phone")
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%`)
        .eq("role", "user")
        .limit(10);
    if (signal) q.abortSignal(signal);
    const { data, error } = await q;
    throwIfError(error, "searchUsers");
    return data ?? [];
}

export async function getProformasByContract(contractId) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("proformas")
        .select("*")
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
        .insert({ ...payload, created_by: auth?.user?.id })
        .select("id")
        .single();
    throwIfError(error, "createProforma");
    return data.id;
}

export async function getReceiptsByContract(contractId) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("receipts")
        .select("*")
        .eq("contract_id", contractId)
        .order("payment_date", { ascending: false });
    throwIfError(error, "getReceiptsByContract");
    return data ?? [];
}

export async function createReceipt(payload) {
    const supabase = await getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase
        .from("receipts")
        .insert({ ...payload, created_by: auth?.user?.id })
        .select("id")
        .single();
    throwIfError(error, "createReceipt");
    return data.id;
}

export async function getContractStatusCounts(userId) {
    const supabase = await getSupabase();
    const [draft, active] = await Promise.all([
        supabase
            .from("contracts")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("status", "draft"),
        supabase
            .from("contracts")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("status", "active"),
    ]);
    return {
        draft: draft.count ?? 0,
        active: active.count ?? 0,
    };
}

export async function getActiveContractsForProforma() {
    const supabase = await getSupabase();

    const { data, error } = await supabase
        .from("contracts")
        .select(
            "id, contract_number, user_id, status, start_date, end_date, profiles:user_id(first_name,last_name,avatar_url,phone,is_active)",
        )
        .eq("status", "active")
        .order("created_at", { ascending: false });

    throwIfError(error, "getActiveContractsForProforma");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (data ?? []).map((c) => {
        const end = c.end_date ? new Date(c.end_date) : null;
        if (end) end.setHours(0, 0, 0, 0);
        const isExpired = end && end < today;

        return {
            id: c.id,
            contract_number: c.contract_number,
            user_name:
                `${c.profiles?.first_name ?? ""} ${
                    c.profiles?.last_name ?? ""
                }`.trim() || "کاربر نامشخص",
            user_avatar: c.profiles?.avatar_url ?? null,
            user_initial: c.profiles?.first_name?.charAt(0) || "?",
            user_phone: c.profiles?.phone ?? null,
            user_is_active: c.profiles?.is_active !== false,
            status: isExpired ? "expired" : c.status,
        };
    });
}
