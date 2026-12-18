// _lib/services/contract-service.js
// تابع getContractsByUser را با این نسخه جایگزین کنید.
// قراردادهای کاربر + مشتری + تجهیزات + پیش‌فاکتورها + وصولی‌ها + مانده در یک کوئری
// (قبلاً برای هر قرارداد چند درخواست جدا زده می‌شد).

export async function getContractsByUser(userId) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
        .from("contracts")
        .select(
            `*,
             profiles:user_id(first_name,last_name,phone,national_id,address),
             contract_equipment(*),
             proformas(*, profiles:user_id(first_name,last_name,phone)),
             receipts(id, contract_id, amount, payment_date, method, note, created_at,
                      creator:created_by(first_name,last_name)),
             balance:contract_balance`,
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("created_at", { referencedTable: "proformas", ascending: false })
        .order("payment_date", { referencedTable: "receipts", ascending: false })
        .order("created_at", { referencedTable: "receipts", ascending: false });
    throwIfError(error, "getContractsByUser");
    return data ?? [];
}
