import "server-only";

import { getCurrentProfile } from "@/lib/profile";
// ⚠️ مسیر و نام کلاینت سروری Supabase را مطابق پروژه‌ی خودتان تنظیم کنید
import { createClient } from "@/lib/supabase/server";

// ────────────────────────────────────────────────────────
// ثابت‌ها
// ────────────────────────────────────────────────────────
const DAY_MS = 1000 * 60 * 60 * 24;
const WARNING_DAYS = 30; // همان آستانه‌ی ProfileCard
const MONTHS_BACK = 6; // تعداد ماه‌های نمودار مالی
const ATTENTION_LIMIT = 6; // تعداد کاربران در لیست «قراردادهای نیازمند توجه»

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

// سال و ماه شمسی (با رقم لاتین تا بشود با آن محاسبه کرد)
const persianYearMonth = new Intl.DateTimeFormat(
    "en-US-u-ca-persian-nu-latn",
    { timeZone: "Asia/Tehran", year: "numeric", month: "numeric" },
);

function toPersianYM(date) {
    const parts = persianYearMonth.formatToParts(date);
    return {
        y: Number(parts.find((p) => p.type === "year").value),
        m: Number(parts.find((p) => p.type === "month").value),
    };
}

// ۶ ماه شمسی اخیر، از قدیمی به جدید
function buildMonthBuckets(now = new Date()) {
    let { y, m } = toPersianYM(now);
    const buckets = [];

    for (let i = 0; i < MONTHS_BACK; i++) {
        buckets.unshift({
            key: `${y}-${m}`,
            month: PERSIAN_MONTHS[m - 1],
            invoiced: 0,
            paid: 0,
        });
        m -= 1;
        if (m === 0) {
            m = 12;
            y -= 1;
        }
    }
    return buckets;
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
    if (days <= WARNING_DAYS) return "warning";
    return "ok";
}

// ────────────────────────────────────────────────────────
// تابع اصلی
// ────────────────────────────────────────────────────────
// ✅ نقش کاربر همین‌جا و از روی دیتابیس چک می‌شود؛ حتی اگر کسی این تابع را
//    از جای دیگری صدا بزند، برای غیرادمین فقط null برمی‌گردد.
// نکته: اگر getCurrentProfile را با cache() ری‌اکت بپیچید، این چک
//    کوئری اضافه‌ای نمی‌زند.
export async function getAdminStats() {
    const me = await getCurrentProfile();
    if (me?.role !== "admin" || me?.is_active === false) return null;

    const supabase = await createClient();
    const since = new Date(Date.now() - 200 * DAY_MS).toISOString();

    const [usersRes, invoicesRes, paymentsRes, ticketsRes] = await Promise.all([
        supabase
            .from("profiles")
            .select("id, first_name, last_name, is_active, contract_end_date")
            .eq("role", "user"),
        supabase
            .from("invoices")
            .select("grand_total, created_at")
            .gte("created_at", since),
        supabase
            .from("payments")
            .select("amount, payment_date")
            .gte("payment_date", since),
        supabase
            .from("tickets")
            .select("id", { count: "exact", head: true })
            .eq("status", "open"),
    ]);

    const failed = [usersRes, invoicesRes, paymentsRes, ticketsRes].find(
        (r) => r.error,
    );
    if (failed) {
        console.error("getAdminStats:", failed.error.message);
        return null;
    }

    // ── قراردادها (فقط کاربران فعال) ──
    const users = usersRes.data ?? [];
    const counts = { ok: 0, warning: 0, expired: 0, none: 0 };
    const attention = [];

    for (const u of users.filter((u) => u.is_active)) {
        const days = u.contract_end_date
            ? daysUntil(u.contract_end_date)
            : null;
        const status = statusOf(days);
        counts[status] += 1;

        if (days !== null) {
            attention.push({
                id: u.id,
                name: `${u.first_name} ${u.last_name}`.trim(),
                days,
                status,
            });
        }
    }
    attention.sort((a, b) => a.days - b.days);

    // ── فاکتور و پرداخت به تفکیک ماه شمسی ──
    const buckets = buildMonthBuckets();
    const byKey = new Map(buckets.map((b) => [b.key, b]));

    const addTo = (dateValue, field, amount) => {
        const { y, m } = toPersianYM(new Date(dateValue));
        const bucket = byKey.get(`${y}-${m}`);
        if (bucket) bucket[field] += Number(amount) || 0;
    };

    // ⚠️ PostgREST به‌طور پیش‌فرض ۱۰۰۰ ردیف برمی‌گرداند. اگر در ۶ ماه بیشتر از
    //    این تعداد فاکتور/پرداخت دارید، این بخش را به یک RPC یا View در
    //    Postgres (با SUM و GROUP BY) منتقل کنید.
    invoicesRes.data?.forEach((r) =>
        addTo(r.created_at, "invoiced", r.grand_total),
    );
    paymentsRes.data?.forEach((r) => addTo(r.payment_date, "paid", r.amount));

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
        attention: attention.slice(0, ATTENTION_LIMIT),
        monthly: buckets.map(({ month, invoiced, paid }) => ({
            month,
            invoiced,
            paid,
        })),
    };
}