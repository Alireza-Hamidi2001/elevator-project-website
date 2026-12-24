// app/api/export/proformas/route.js
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const STATUS_LABEL = {
    pending: "در انتظار",
    approved: "تاییدشده",
    rejected: "ردشده",
    cancelled: "ابطال‌شده",
};

const persianDateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
});

function formatPersianDateTime(dateString) {
    if (!dateString) return "—";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "—";
    return persianDateTimeFormatter.format(d);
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
            .from("proformas")
            .select(
                `*,
                 profiles:user_id(first_name,last_name,phone),
                 contracts:contract_id(contract_number)`,
            )
            .order("created_at", { ascending: false });

        if (status && status !== "all") {
            query = query.eq("status", status);
        }

        const { data, error } = await query;
        if (error) {
            console.error("Export proformas:", error);
            return NextResponse.json(
                { error: "خطا در دریافت داده" },
                { status: 500 },
            );
        }

        let filtered = data || [];
        if (q) {
            const ql = q.toLowerCase();
            filtered = filtered.filter((p) => {
                const fullName = `${p.profiles?.first_name ?? ""} ${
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

        const workbook = new ExcelJS.Workbook();
        workbook.creator = "Abadis";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("پیش‌فاکتورها", {
            views: [{ rightToLeft: true }],
        });

        sheet.columns = [
            { header: "ردیف", key: "row", width: 6 },
            { header: "شماره پیش‌فاکتور", key: "number", width: 18 },
            { header: "شماره قرارداد", key: "contractNumber", width: 15 },
            { header: "نام مشتری", key: "customer", width: 25 },
            { header: "عنوان", key: "title", width: 30 },
            { header: "مبلغ\n(ریال)", key: "amount", width: 18 },
            { header: "وضعیت", key: "status", width: 12 },
            { header: "تاریخ ثبت", key: "createdAt", width: 18 },
        ];

        // استایل هدر
        const headerRow = sheet.getRow(1);
        headerRow.height = 30;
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

        filtered.forEach((p, idx) => {
            sheet.addRow({
                row: idx + 1,
                number: p.proforma_number ?? "—",
                contractNumber: p.contracts?.contract_number ?? "—",
                customer:
                    `${p.profiles?.first_name ?? ""} ${
                        p.profiles?.last_name ?? ""
                    }`.trim() || "—",
                title: p.title ?? "—",
                amount: Number(p.amount ?? 0),
                status: STATUS_LABEL[p.status] || p.status,
                createdAt: formatPersianDateTime(p.created_at),
            });
        });

        // zebra + border
        for (let i = 2; i <= sheet.rowCount; i++) {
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
                };
                cell.border = {
                    top: { style: "thin", color: { argb: "FFBFBFBF" } },
                    left: { style: "thin", color: { argb: "FFBFBFBF" } },
                    bottom: { style: "thin", color: { argb: "FFBFBFBF" } },
                    right: { style: "thin", color: { argb: "FFBFBFBF" } },
                };
            });

            // ستون مبلغ
            const amountCell = row.getCell(6);
            amountCell.numFmt = "#,##0";
            amountCell.alignment = {
                vertical: "middle",
                horizontal: "center",
            };
        }

        sheet.views = [
            { state: "frozen", xSplit: 0, ySplit: 1, rightToLeft: true },
        ];

        const buffer = await workbook.xlsx.writeBuffer();

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type":
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": 'attachment; filename="proformas.xlsx"',
            },
        });
    } catch (err) {
        console.error("Export proformas route:", err);
        return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
    }
}
