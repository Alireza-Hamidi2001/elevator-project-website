// app/api/export/contracts/route.js
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const STATUS_LABEL = {
    draft: "پیش‌نویس",
    active: "فعال",
    finished: "پایان‌یافته",
    cancelled: "لغوشده",
};

const SERVICE_LABEL = {
    standard: "استاندارد",
    advanced: "پیشرفته",
    gold: "طلایی",
    other: "سایر",
};

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
});

const persianDateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
});

function formatPersianDate(dateString) {
    if (!dateString) return "—";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "—";
    return persianDateFormatter.format(d);
}

function formatPersianDateTime(dateString) {
    if (!dateString) return "—";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "—";
    return persianDateTimeFormatter.format(d);
}

// وضعیت مالی بر اساس balance
function getBalanceLabel(balance) {
    if (balance === null || balance === undefined) return "—";
    const n = Number(balance);
    if (Number.isNaN(n)) return "—";
    if (n > 0) return "بدهکار";
    if (n === 0) return "تسویه";
    return "بستانکار";
}

export async function GET(request) {
    try {
        const profile = await getCurrentProfile();
        if (!profile) {
            return NextResponse.json(
                { error: "احراز هویت نشده" },
                { status: 401 },
            );
        }

        const { searchParams } = new URL(request.url);
        const q = searchParams.get("q")?.trim() || "";
        const status = searchParams.get("status");

        const supabase = await getSupabase();

        let query = supabase
            .from("contracts")
            .select(
                `*,
                 profiles:user_id(first_name,last_name,phone,national_id),
                 contract_equipment(*),
                 proformas(id, proforma_number, title, amount, status),
                 receipts(id, amount, payment_date),
                 balance:contract_balance`,
            )
            .order("created_at", { ascending: false });

        if (status && status !== "all") {
            query = query.eq("status", status);
        }

        const { data: contracts, error } = await query;
        if (error) {
            console.error("Export contracts:", error);
            return NextResponse.json(
                { error: "خطا در دریافت داده" },
                { status: 500 },
            );
        }

        let filtered = contracts || [];
        if (q) {
            const ql = q.toLowerCase();
            filtered = filtered.filter((c) => {
                const fullName = `${c.profiles?.first_name ?? ""} ${
                    c.profiles?.last_name ?? ""
                }`.toLowerCase();
                const num = String(c.contract_number ?? "").toLowerCase();
                const phone = String(c.profiles?.phone ?? "").toLowerCase();
                return (
                    fullName.includes(ql) ||
                    num.includes(ql) ||
                    phone.includes(ql)
                );
            });
        }

        // ─── ساخت Workbook ────────────────────────────────────
        const workbook = new ExcelJS.Workbook();
        workbook.creator = "Abadis";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("قراردادها", {
            views: [{ rightToLeft: true }],
        });

        // ─── تعریف ستون‌ها ────────────────────────────────────
        const columns = [
            { header: "ردیف", key: "row", width: 6 },
            { header: "شماره قرارداد", key: "contractNumber", width: 15 },
            { header: "مشتری", key: "customer", width: 25 },
            {
                header: "مانده حساب\n(ریال)",
                key: "balance",
                width: 20,
            },
            { header: "وضعیت مالی", key: "balanceLabel", width: 15 },

            { header: "کد ملی", key: "nationalId", width: 12 },
            { header: "تلفن", key: "phone", width: 15 },
            { header: "سطح خدمات", key: "serviceLevel", width: 12 },
            { header: "وضعیت", key: "status", width: 12 },
            { header: "مدت\n(ماه)", key: "duration", width: 10 },
            { header: "تاریخ شروع", key: "startDate", width: 15 },
            { header: "تاریخ پایان", key: "endDate", width: 15 },
            { header: "قیمت واحد\n(ریال)", key: "unitPrice", width: 18 },
            { header: "تخفیف ماهانه\n(ریال)", key: "discount", width: 18 },
            { header: "تخفیف کل\n(ریال)", key: "discountTotal", width: 18 },
            { header: "مبلغ کل\n(ریال)", key: "totalAmount", width: 18 },
            {
                header: "تعداد\nپیش‌فاکتور",
                key: "proformaCount",
                width: 16,
            },
            {
                header: "پیش‌فاکتور\nتاییدشده",
                key: "proformaApprovedCount",
                width: 18,
            },
            {
                header: "مبلغ پیش‌فاکتور\nتاییدشده (ریال)",
                key: "proformaApprovedTotal",
                width: 24,
            },
            { header: "تعداد\nوصولی", key: "receiptCount", width: 14 },
            {
                header: "جمع وصولی\n(ریال)",
                key: "receiptTotal",
                width: 20,
            },
            { header: "آدرس", key: "address", width: 35 },
            { header: "تاریخ ثبت قرارداد", key: "createdAt", width: 18 },
        ];

        sheet.columns = columns;

        // ─── استایل هدر ──────────────────────────────────────
        const headerRow = sheet.getRow(1);
        headerRow.height = 40;
        headerRow.eachCell((cell) => {
            cell.font = {
                bold: true,
                size: 9,
                color: { argb: "FFFFFFFF" },
                name: "Tahoma",
            };
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF7C4A1E" },
            };
            cell.alignment = {
                vertical: "middle",
                horizontal: "center",
                wrapText: true,
            };
            cell.border = {
                top: { style: "thin", color: { argb: "FF000000" } },
                left: { style: "thin", color: { argb: "FF000000" } },
                bottom: { style: "thin", color: { argb: "FF000000" } },
                right: { style: "thin", color: { argb: "FF000000" } },
            };
        });

        // ─── داده‌ها ──────────────────────────────────────────
        filtered.forEach((c, idx) => {
            const customer =
                `${c.profiles?.first_name ?? ""} ${
                    c.profiles?.last_name ?? ""
                }`.trim() || "—";

            const duration = Number(c.duration_months ?? 0);
            const unitPrice = Number(c.unit_price ?? 0);
            const discount = Number(c.discount_percent ?? 0);
            const discountTotal = discount * duration;
            const totalAmount = Number(c.total_amount ?? 0);

            const proformas = c.proformas || [];
            const proformaCount = proformas.length;
            const proformaApproved = proformas.filter(
                (p) => p.status === "approved",
            );
            const proformaApprovedCount = proformaApproved.length;
            const proformaApprovedTotal = proformaApproved.reduce(
                (s, p) => s + Number(p.amount ?? 0),
                0,
            );

            const receipts = c.receipts || [];
            const receiptCount = receipts.length;
            const receiptTotal = receipts.reduce(
                (s, r) => s + Number(r.amount ?? 0),
                0,
            );

            const balance =
                c.balance === null || c.balance === undefined
                    ? null
                    : Number(c.balance);
            const balanceLabel = getBalanceLabel(balance);

            sheet.addRow({
                row: idx + 1,
                contractNumber: c.contract_number ?? "—",
                customer,
                nationalId: c.profiles?.national_id ?? "—",
                balance: balance !== null ? balance : "—",
                balanceLabel,
                phone: c.profiles?.phone ?? "—",
                serviceLevel: SERVICE_LABEL[c.service_level] || "—",
                status: STATUS_LABEL[c.status] || c.status,
                duration: duration || "—",
                startDate: formatPersianDate(c.start_date),
                endDate: formatPersianDate(c.end_date),
                unitPrice,
                discount,
                discountTotal,
                totalAmount,
                proformaCount,
                proformaApprovedCount,
                proformaApprovedTotal,
                receiptCount,
                receiptTotal,
                address: c.address ?? "—",
                createdAt: formatPersianDateTime(c.created_at),
            });
        });

        // ─── استایل ردیف‌های داده (zebra) ────────────────────
        const dataStartRow = 2;
        const dataEndRow = sheet.rowCount;

        for (let i = dataStartRow; i <= dataEndRow; i++) {
            const row = sheet.getRow(i);
            row.height = 22;

            const isEven = i % 2 === 0;
            const bgColor = isEven ? "FFF5EFE7" : "FFFFFFFF";

            row.eachCell({ includeEmpty: true }, (cell) => {
                cell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: bgColor },
                };
                cell.font = {
                    size: 8,
                    name: "Tahoma",
                    color: { argb: "FF000000" },
                };
                cell.alignment = {
                    vertical: "middle",
                    horizontal: "center",
                    wrapText: false,
                };
                cell.border = {
                    top: { style: "thin", color: { argb: "FFBFBFBF" } },
                    left: { style: "thin", color: { argb: "FFBFBFBF" } },
                    bottom: { style: "thin", color: { argb: "FFBFBFBF" } },
                    right: { style: "thin", color: { argb: "FFBFBFBF" } },
                };
            });

            // ستون‌های عددی — وسط‌چین + فرمت عدد
            const numericCols = [4, 10, 13, 14, 15, 16, 17, 18, 19, 20, 21];
            for (const colNum of numericCols) {
                const cell = row.getCell(colNum);
                cell.numFmt = "#,##0";
                cell.alignment = {
                    vertical: "middle",
                    horizontal: "center",
                };
            }

            // ستون آدرس — وسط‌چین + wrap
            const addressCell = row.getCell(22);
            addressCell.alignment = {
                vertical: "middle",
                horizontal: "center",
                wrapText: true,
            };
        }

        // Freeze header
        sheet.views = [
            { state: "frozen", xSplit: 0, ySplit: 1, rightToLeft: true },
        ];

        // ─── خروجی ─────────────────────────────────────────────
        const buffer = await workbook.xlsx.writeBuffer();

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type":
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": 'attachment; filename="contracts.xlsx"',
            },
        });
    } catch (err) {
        console.error("Export contracts route:", err);
        return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
    }
}
