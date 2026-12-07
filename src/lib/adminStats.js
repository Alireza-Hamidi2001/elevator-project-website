// lib/adminStats.js
import "server-only";

import { getCurrentProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { getContractState } from "@/lib/contract";

const DAY_MS = 1000 * 60 * 60 * 24;
const ATTENTION_LIMIT = 4;
const MIN_YEAR = 1380;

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
    const base = Date.UTC(y + 621, 2, 21, 12) + offsetDays * DAY_MS;

    for (let delta = -5; delta <= 5; delta++) {
        const t = base + delta * DAY_MS;
        const p = tehranParts(new Date(t));
        if (p.y === y && p.m === m && p.d === 1) {
            return new Date(t - ((p.h * 60 + p.mi) * 60 + p.s) * 1000);
        }
    }
    throw new Error(`persianMonthStart: ${y}/${m} پیدا نشد`);
}

export async function getAdminStats({ year } = {}) {
    const me = await getCurrentProfile();
    if (me?.role !== "admin" || me?.is_active === false) return null;

    try {
        const supabase = await createClient();

        const now = tehranParts(new Date());
        const currentYear = now.y;
        const parsed = Number.parseInt(year, 10);
        const selectedYear =
            Number.isInteger(parsed) &&
            parsed >= MIN_YEAR &&
            parsed <= currentYear
                ? parsed
                : currentYear;

        const bounds = Array.from({ length: 13 }, (_, i) =>
            (i < 12
                ? persianMonthStart(selectedYear, i + 1)
                : persianMonthStart(selectedYear + 1, 1)
            ).toISOString(),
        );

        // 👈 کوئری جدید: لیست فاکتورها با نام کاربر (برای نمایش در Tooltip)
        const [usersRes, ticketsRes, financeRes, firstInvoiceRes, invoicesRes] =
            await Promise.all([
                supabase
                    .from("profiles")
                    .select(
                        "id, first_name, last_name, is_active, contract_start_date, contract_end_date",
                    )
                    .eq("role", "user"),
                supabase
                    .from("tickets")
                    .select("id", { count: "exact", head: true })
                    .eq("status", "open"),
                supabase.rpc("admin_monthly_finance", { p_bounds: bounds }),
                supabase
                    .from("invoices")
                    .select("created_at")
                    .order("created_at", { ascending: true })
                    .limit(1),
                // 👈 دریافت فاکتورها با نام کاربر برای هر ماه
                supabase
                    .from("invoices")
                    .select(
                        "id, created_at, user_id, profiles:user_id(first_name, last_name)",
                    )
                    .gte("created_at", bounds[0])
                    .lt("created_at", bounds[12]),
            ]);

        const failed = [
            usersRes,
            ticketsRes,
            financeRes,
            firstInvoiceRes,
            invoicesRes,
        ].find((r) => r.error);
        if (failed) throw new Error(failed.error.message);

        const users = usersRes.data ?? [];
        const counts = { ok: 0, warning: 0, expired: 0, none: 0 };
        const attentionAll = [];

        for (const u of users.filter((u) => u.is_active)) {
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

        // 👈 پردازش فاکتورها برای هر ماه
        const invoiceList = invoicesRes.data ?? [];
        const monthInvoices = Array.from({ length: 12 }, () => []);
        for (const inv of invoiceList) {
            const invDate = new Date(inv.created_at);
            // پیدا کردن ماه شمسی
            for (let i = 0; i < 12; i++) {
                if (
                    invDate >= new Date(bounds[i]) &&
                    invDate < new Date(bounds[i + 1])
                ) {
                    monthInvoices[i].push({
                        id: inv.id,
                        customerName: inv.profiles
                            ? `${inv.profiles.first_name} ${inv.profiles.last_name}`.trim()
                            : "ناشناس",
                    });
                    break;
                }
            }
        }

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
                invoices: monthInvoices[i] || [], // 👈 اضافه شد
            };
        });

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
