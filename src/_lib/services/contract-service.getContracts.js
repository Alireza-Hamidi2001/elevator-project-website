// _lib/services/contract-service.js
// فقط تابع getContracts را با این نسخه جایگزین کنید (بقیه‌ی فایل بدون تغییر).
// تغییرها نسبت به نسخه‌ی قبلی:
//   • receipts(...)  → وصولی‌های هر قرارداد در همان یک کوئری (با نام ثبت‌کننده)
//   • balance:contract_balance → مانده‌ی حساب از تابع محاسباتی دیتابیس (migration)

export async function getContracts({
    page = 1,
    limit = 10,
    status = null,
    userId = null,
} = {}) {
    const supabase = await getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let q = supabase
        .from("contracts")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone,national_id,address),
             contract_equipment(*),
             proformas(*, profiles:user_id(first_name,last_name,phone)),
             receipts(id, contract_id, amount, payment_date, method, note, created_at,
                      creator:created_by(first_name,last_name)),
             balance:contract_balance`,
            { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .order("created_at", { referencedTable: "proformas", ascending: false })
        .order("payment_date", { referencedTable: "receipts", ascending: false })
        .order("created_at", { referencedTable: "receipts", ascending: false })
        .range(from, to);

    if (status) q = q.eq("status", status);
    if (userId) q = q.eq("user_id", userId);

    const { data, count, error } = await q;
    throwIfError(error, "getContracts");

    return {
        contracts: data ?? [],
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
        page,
    };
}
