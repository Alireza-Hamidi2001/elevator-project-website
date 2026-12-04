import "server-only";

import { getCurrentProfile } from "@/lib/profile";
// ⚠️ مسیر/نام کلاینت سروری Supabase را مطابق پروژه‌ی خودتان تنظیم کنید
import { createClient } from "@/lib/supabase/server";
import { CONTRACT_WARNING_DAYS } from "@/lib/contract";

// ────────────────────────────────────────────────────────
// ثابت‌ها
// ────────────────────────────────────────────────────────
const DAY_MS = 1000 * 60 * 60 * 24;
const ATTENTION_LIMIT = 6; // حداکثر تعداد ردیف در «قراردادهای نیازمند توجه»
const MIN_YEAR = 1380; // کمترین سال قابل انتخاب در فیلتر

const PERSIAN_MONTHS = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
];

// ────────────────────────────────────────────────────────
// تقویم شمسی (به وقت تهران) با Intl
// ────────────────────────────────────────────────────────
const tehranFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
});

function tehranParts(date) {
    const p = {};
    for (const { type, value } of tehranFormatter.formatToParts(date)) {
        p[type] = value;
    }
    return {
        y: Number(p.year),
        m: Number(p.month),
        d: Number(p.day),
        h: Number(p.hour),
        mi: Number(p.minute),
        s: Number(p.second),
    };
}

// لحظه‌ی شروع (ساعت ۰۰:۰۰ تهران) روز اول ماه m از سال شمسی y
function persianMonthStart(y, m) {
    // ۶ ماه اول ۳۱ روزه، ۵ ماه بعد ۳۰ روزه
    const offsetDays = m <= 7 ? (m - 1) * 31 : 6 * 31 + (m - 7) * 30;
    // تخمین: ۱ فروردین ≈ ۲۱ مارس (ظهر). جستجوی ±۵ روز اختلاف کبیسه را جبران می‌کند
    const base = Date.UTC(y + 621, 2, 21, 12) + offsetDays * DAY_MS;

    for (let delta = -5; delta <= 5; delta++) {
        const t = base + delta * DAY_MS;
        const p = tehranParts(new Date(t));
        if (p.y === y && p.m === m && p.d === 1) {
            // برگرداندن به ساعت ۰۰:۰۰ همان روز
            return new Date(t - ((p.h * 60 + p.mi) * 60 + p.s) * 1000);
        }
    }
    throw new Error(`persianMonthStart: ${y}/${m} پیدا نشد`);
}

// ────────────────────────────────────────────────────────
// منطق قرارداد (هم‌خوان با getContractInfo در ProfileCard)
// ────────────────────────────────────────────────────────
function daysUntil(dateString) {
    const end = new Date(dateString);
    end.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end - today) / DAY_MS);
}

function statusOf(days) {
    if (days === null) return "none";
    if (days < 0) return "expired";
    if (days <= CONTRACT_WARNING_DAYS) return "warning";
    return "ok";
}

// ────────────────────────────────────────────────────────
// تابع اصلی
// ────────────────────────────────────────────────────────
// ✅ نقش کاربر همین‌جا و از روی دیتابیس چک می‌شود؛ حتی اگر کسی این تابع را
//    از جای دیگری صدا بزند، برای غیرادمین فقط null برمی‌گردد.
// ✅ ورودی year از URL می‌آید؛ اینجا اعتبارسنجی می‌شود (هیچ‌چیز را باور نکنید)
export async function getAdminStats({ year } = {}) {
    const me = await getCurrentProfile();
    if (me?.role !== "admin" || me?.is_active === false) return null;

    try {
        const supabase = await createClient();

        // ── سال انتخابی (اعتبارسنجی) ──
        const now = tehranParts(new Date());
        const currentYear = now.y;
        const parsed = Number.parseInt(year, 10);
        const selectedYear =
            Number.isInteger(parsed) &&
            parsed >= MIN_YEAR &&
            parsed <= currentYear
                ? parsed
                : currentYear;

        // ۱۳ مرز: شروع ۱۲ ماه + شروع فروردین سال بعد
        const bounds = Array.from({ length: 13 }, (_, i) =>
            (i < 12
                ? persianMonthStart(selectedYear, i + 1)
                : persianMonthStart(selectedYear + 1, 1)
            ).toISOString(),
        );

        const [usersRes, ticketsRes, financeRes, firstInvoiceRes] =
            await Promise.all([
                supabase
                    .from("profiles")
                    .select(
                        "id, first_name, last_name, is_active, contract_end_date",
                    )
                    .eq("role", "user"),
                supabase
                    .from("tickets")
                    .select("id", { count: "exact", head: true })
                    .eq("status", "open"),
                // تابع SQL: sql/admin_monthly_finance.sql
                supabase.rpc("admin_monthly_finance", { p_bounds: bounds }),
                supabase
                    .from("invoices")
                    .select("created_at")
                    .order("created_at", { ascending: true })
                    .limit(1),
            ]);

        const failed = [usersRes, ticketsRes, financeRes, firstInvoiceRes].find(
            (r) => r.error,
        );
        if (failed) throw new Error(failed.error.message);

        // ── قراردادها (فقط کاربران فعال) ──
        const users = usersRes.data ?? [];
        const counts = { ok: 0, warning: 0, expired: 0, none: 0 };
        const attentionAll = [];

        for (const u of users.filter((u) => u.is_active)) {
            const days = u.contract_end_date
                ? daysUntil(u.contract_end_date)
                : null;
            const status = statusOf(days);
            counts[status] += 1;

            // فقط منقضی‌شده‌ها و رو‌به‌پایان‌ها (≤ CONTRACT_WARNING_DAYS)
            if (status === "expired" || status === "warning") {
                attentionAll.push({
                    id: u.id,
                    name: `${u.first_name} ${u.last_name}`.trim(),
                    days,
                    status,
                });
            }
        }
        attentionAll.sort((a, b) => a.days - b.days); // فوری‌ترین اول

        // ── گزارش مالی ۱۲ ماه سال انتخابی ──
        const rows = new Map(
            (financeRes.data ?? []).map((r) => [Number(r.month_idx), r]),
        );
        const months = PERSIAN_MONTHS.map((label, i) => {
            const r = rows.get(i + 1);
            return {
                index: i + 1,
                label,
                invoiceCount: Number(r?.invoice_count ?? 0),
                totalAmount: Number(r?.total_amount ?? 0),
                paidAmount: Number(r?.paid_amount ?? 0),
            };
        });

        // سال‌های قابل انتخاب: از اولین فاکتور تا امسال
        const firstInvoice = firstInvoiceRes.data?.[0]?.created_at;
        const firstYear = firstInvoice
            ? tehranParts(new Date(firstInvoice)).y
            : currentYear;
        const fromYear = Math.max(MIN_YEAR, Math.min(firstYear, selectedYear));
        const years = [];
        for (let y = fromYear; y <= currentYear; y++) years.push(y);

        return {
            kpis: {
                totalUsers: users.length,
                expiringSoon: counts.warning,
                expired: counts.expired,
                openTickets: ticketsRes.count ?? 0,
            },
            contractStatus: ["ok", "warning", "expired", "none"].map((key) => ({
                key,
                value: counts[key],
            })),
            attention: attentionAll.slice(0, ATTENTION_LIMIT),
            attentionTotal: attentionAll.length,
            finance: {
                year: selectedYear,
                years,
                // امسال: ماه جاری؛ سال‌های قبل: گزارش سالانه
                defaultMonth:
                    selectedYear === currentYear ? String(now.m) : "annual",
                months,
            },
        };
    } catch (error) {
        console.error("getAdminStats:", error);
        return null;
    }
}
