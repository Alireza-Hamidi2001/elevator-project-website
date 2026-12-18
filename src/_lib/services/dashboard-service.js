// _lib/services/dashboard-service.js
// همه‌ی داده‌ی داشبورد از همین‌جا می‌آید.
// - cache() از React: اگر چند بخش از صفحه یک داده را بخواهند، فقط یک درخواست به دیتابیس می‌رود.
// - خطا throw نمی‌شود؛ null برمی‌گردد تا فقط همان باکس پیام خطا نشان دهد نه کل صفحه.
import "server-only";
import { cache } from "react";
import { getSupabase } from "./_shared";
import { CONTRACT_WARNING_DAYS } from "@/_lib/contract";
import { RECEIPT_ALLOWED_CONTRACT_STATUSES } from "@/_lib/receipt";
import {
    JALALI_MONTHS,
    daysBetween,
    jalaliYMD,
    jalaliYearRange,
    todayISO,
} from "@/_lib/jalali";

const num = (v) => Number(v ?? 0) || 0;

function fail(scope, error) {
    console.error(`[dashboard] ${scope}:`, error?.message ?? error);
    return null;
}

/* ══════════════════════════════════════════════
   ادمین / کارشناس بازرگانی
   ══════════════════════════════════════════════ */

/** کاربران + قراردادها + پیش‌فاکتورها + مطالبات — یک RPC */
export const getStaffOverview = cache(async () => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.rpc("dashboard_overview", {
        p_warning_days: CONTRACT_WARNING_DAYS,
        p_billable: RECEIPT_ALLOWED_CONTRACT_STATUSES,
    });
    if (error) return fail("getStaffOverview", error);

    const d = data ?? {};
    return {
        users: {
            total: num(d.users?.total),
            active: num(d.users?.active),
            new30: num(d.users?.new30),
        },
        contracts: {
            ok: num(d.contracts?.ok),
            warning: num(d.contracts?.warning),
            overdue: num(d.contracts?.overdue),
            draft: num(d.contracts?.draft),
            closed: num(d.contracts?.closed),
        },
        attention: d.attention ?? [],
        attentionTotal: num(d.attentionTotal),
        proformas: {
            pending: num(d.proformas?.pending),
            approved: num(d.proformas?.approved),
            rejected: num(d.proformas?.rejected),
            cancelled: num(d.proformas?.cancelled),
            pendingAmount: num(d.proformas?.pendingAmount),
            approvedAmount: num(d.proformas?.approvedAmount),
        },
        pendingProformas: d.pendingProformas ?? [],
        receivables: {
            paid: num(d.receivables?.paid),
            balance: num(d.receivables?.balance),
            contractCount: num(d.receivables?.contractCount),
        },
        topDebtors: d.topDebtors ?? [],
    };
});

/** گزارش مالی یک سال شمسی: ۱۲ ماه + روش‌های پرداخت */
export const getStaffFinance = cache(async (year) => {
    const supabase = await getSupabase();
    const { from, to } = jalaliYearRange(year);

    const { data, error } = await supabase.rpc("dashboard_finance", {
        p_from: from,
        p_to: to,
    });
    if (error) return fail("getStaffFinance", error);

    const months = JALALI_MONTHS.map((label, i) => ({
        index: i + 1,
        label,
        receipts: 0,
        receiptCount: 0,
        proformas: 0,
    }));

    for (const r of data?.receipts ?? []) {
        const bucket = months[jalaliYMD(r.d).m - 1];
        if (!bucket) continue;
        bucket.receipts += num(r.amount);
        bucket.receiptCount += num(r.n);
    }
    for (const r of data?.proformas ?? []) {
        const bucket = months[jalaliYMD(r.d).m - 1];
        if (bucket) bucket.proformas += num(r.amount);
    }

    return {
        year,
        months,
        totals: {
            receipts: months.reduce((s, m) => s + m.receipts, 0),
            receiptCount: months.reduce((s, m) => s + m.receiptCount, 0),
            proformas: months.reduce((s, m) => s + m.proformas, 0),
        },
        methods: (data?.methods ?? []).map((m) => ({
            method: m.method,
            amount: num(m.amount),
            count: num(m.n),
        })),
    };
});

/* ══════════════════════════════════════════════
   کاربر عادی  (RLS فقط داده‌ی خودش را برمی‌گرداند)
   ══════════════════════════════════════════════ */

const CONTRACT_PRIORITY = { active: 1, draft: 2, expired: 3, cancelled: 4 };

function describeContract(c, today) {
    const remainingDays = c.end_date ? daysBetween(today, c.end_date) : null;

    let tone;
    if (c.status === "draft") tone = "draft";
    else if (c.status === "cancelled") tone = "cancelled";
    else if (
        c.status === "expired" ||
        (remainingDays !== null && remainingDays < 0)
    )
        tone = "expired";
    else if (remainingDays !== null && remainingDays <= CONTRACT_WARNING_DAYS)
        tone = "warning";
    else tone = "ok";

    let progress = null;
    let totalDays = null;
    let elapsedDays = null;
    if (c.start_date && c.end_date) {
        const total = daysBetween(c.start_date, c.end_date);
        if (total > 0) {
            totalDays = total;
            elapsedDays = Math.min(
                total,
                Math.max(0, daysBetween(c.start_date, today)),
            );
            progress = (elapsedDays / total) * 100;
        }
    }

    return {
        id: c.id,
        number: c.contract_number,
        status: c.status,
        startDate: c.start_date,
        endDate: c.end_date,
        remainingDays,
        tone,
        progress,
        totalDays,
        elapsedDays,
    };
}

export const getMemberOverview = cache(async (userId) => {
    if (!userId) return null;
    const supabase = await getSupabase();

    const [contracts, pending, pendingCount, receipts] = await Promise.all([
        supabase
            .from("contracts")
            .select(
                `id, contract_number, status, start_date, end_date,
                 paid:contract_paid, balance:contract_balance`,
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),
        supabase
            .from("proformas")
            .select("id, proforma_number, title, amount, created_at")
            .eq("user_id", userId)
            .eq("status", "pending")
            .order("created_at", { ascending: false })
            .limit(4),
        supabase
            .from("proformas")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("status", "pending"),
        supabase
            .from("receipts")
            .select(
                `id, amount, payment_date, method,
                 contracts:contract_id!inner(contract_number, user_id)`,
            )
            .eq("contracts.user_id", userId)
            .order("payment_date", { ascending: false })
            .limit(5),
    ]);

    const firstError =
        contracts.error || pending.error || pendingCount.error || receipts.error;
    if (firstError) return fail("getMemberOverview", firstError);

    const today = todayISO();
    const rows = contracts.data ?? [];

    // قرارداد جاری: فعال‌ها (نزدیک‌ترین پایان) → پیش‌نویس → منقضی (تازه‌ترین) → لغوشده
    const sorted = [...rows].sort((a, b) => {
        const pa = CONTRACT_PRIORITY[a.status] ?? 9;
        const pb = CONTRACT_PRIORITY[b.status] ?? 9;
        if (pa !== pb) return pa - pb;
        const ea = a.end_date ?? "";
        const eb = b.end_date ?? "";
        return a.status === "active" ? ea.localeCompare(eb) : eb.localeCompare(ea);
    });

    const billable = rows.filter((c) =>
        RECEIPT_ALLOWED_CONTRACT_STATUSES.includes(c.status),
    );
    const paid = billable.reduce((s, c) => s + num(c.paid), 0);
    const balance = billable.reduce((s, c) => s + num(c.balance), 0);

    return {
        current: sorted[0] ? describeContract(sorted[0], today) : null,
        otherContracts: Math.max(0, rows.length - 1),
        billing: { debt: paid + balance, paid, balance },
        pendingProformas: { count: pendingCount.count ?? 0, items: pending.data ?? [] },
        receipts: receipts.data ?? [],
    };
});
