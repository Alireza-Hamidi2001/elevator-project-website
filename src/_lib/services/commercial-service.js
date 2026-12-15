// _lib/services/commercial-service.js
import "server-only";
import { getSupabase } from "./_shared";
import { getContractState } from "@/_lib/contract";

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

function persianMonthStart(y, m) {
    const offsetDays = m <= 7 ? (m - 1) * 31 : 6 * 31 + (m - 7) * 30;
    const base = Date.UTC(y + 621, 2, 21, 12) + offsetDays * 86400000;

    for (let delta = -5; delta <= 5; delta++) {
        const t = base + delta * 86400000;
        const p = tehranParts(new Date(t));
        if (p.y === y && p.m === m && p.d === 1) {
            return new Date(t - ((p.h * 60 + p.mi) * 60 + p.s) * 1000);
        }
    }
    throw new Error(`persianMonthStart: ${y}/${m} پیدا نشد`);
}

export async function getCommercialStats({ year } = {}) {
    const supabase = await getSupabase();

    const now = tehranParts(new Date());
    const currentYear = now.y;
    const parsed = Number.parseInt(year, 10);
    const selectedYear =
        Number.isInteger(parsed) && parsed >= 1380 && parsed <= currentYear
            ? parsed
            : currentYear;

    const bounds = Array.from({ length: 13 }, (_, i) =>
        (i < 12
            ? persianMonthStart(selectedYear, i + 1)
            : persianMonthStart(selectedYear + 1, 1)
        ).toISOString(),
    );

    // دریافت کاربران عادی برای نمودار وضعیت قرارداد
    const { data: users } = await supabase
        .from("profiles")
        .select(
            "id, first_name, last_name, is_active, contract_start_date, contract_end_date",
        )
        .eq("role", "user");

    // وضعیت قراردادها
    const counts = { ok: 0, warning: 0, expired: 0, none: 0 };
    const attentionAll = [];

    for (const u of (users || []).filter((u) => u.is_active)) {
        const contract = getContractState(
            u.contract_start_date,
            u.contract_end_date,
        );
        if (!contract) {
            counts.none += 1;
            continue;
        }
        let status = contract.tone;
        if (status === "started") status = "ok";
        counts[status] += 1;
        if (status === "expired" || status === "warning") {
            attentionAll.push({
                id: u.id,
                name: `${u.first_name} ${u.last_name}`.trim(),
                days: contract.remainingDays,
                status,
            });
        }
    }
    attentionAll.sort((a, b) => a.days - b.days);

    // دریافت فاکتورها و پرداخت‌ها برای نمودار وصولی‌ها
    const { data: invoices } = await supabase
        .from("invoices")
        .select(
            "id, created_at, grand_total, payments ( amount, payment_date )",
        )
        .gte("created_at", bounds[0])
        .lt("created_at", bounds[12]);

    // جمع‌بندی وصولی‌ها به تفکیک ماه
    const monthlyPaid = Array.from({ length: 12 }, () => 0);
    const monthlyInvoices = Array.from({ length: 12 }, () => 0);

    for (const inv of invoices || []) {
        const invDate = new Date(inv.created_at);
        for (let i = 0; i < 12; i++) {
            if (
                invDate >= new Date(bounds[i]) &&
                invDate < new Date(bounds[i + 1])
            ) {
                monthlyInvoices[i] += Number(inv.grand_total);
                break;
            }
        }
        for (const p of inv.payments || []) {
            const payDate = new Date(p.payment_date);
            for (let i = 0; i < 12; i++) {
                if (
                    payDate >= new Date(bounds[i]) &&
                    payDate < new Date(bounds[i + 1])
                ) {
                    monthlyPaid[i] += Number(p.amount);
                    break;
                }
            }
        }
    }

    const months = PERSIAN_MONTHS.map((label, i) => ({
        index: i + 1,
        label,
        invoiceAmount: monthlyInvoices[i],
        paidAmount: monthlyPaid[i],
    }));

    // تعداد کل کاربران و قراردادها
    const totalUsers = users?.length || 0;
    const totalInvoices = invoices?.length || 0;

    return {
        contractStatus: ["ok", "warning", "expired", "none"].map((key) => ({
            key,
            value: counts[key],
        })),
        attention: attentionAll.slice(0, 4),
        attentionTotal: attentionAll.length,
        finance: {
            year: selectedYear,
            months,
        },
        kpis: {
            totalUsers,
            totalInvoices,
        },
    };
}
