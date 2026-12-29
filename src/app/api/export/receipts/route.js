// app/api/export/receipts/route.js
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const METHOD_LABEL = {
    cash: "نقدی",
    card: "کارت",
    cheque: "چک",
    transfer: "واریز / انتقال",
};

const BANK_LABEL = {
    pasargad: "بانک پاسارگاد",
    resalat: "بانک رسالت",
    shahr: "بانک شهر",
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
        const method = searchParams.get("method");
        const bank = searchParams.get("bank");
        const contractId = searchParams.get("contract");

        const supabase = await getSupabase();

        let query = supabase
            .from("receipts")
            .select(
                `*,
                 creator:created_by(first_name,last_name),
                 contracts:contract_id(
                     contract_number,
                     profiles:user_id(first_name,last_name)
                 )`,
            )
            .order("payment_date", { ascending: false });

        if (method) query = query.eq("method", method);
        if (bank) query = query.eq("bank", bank);
        if (contractId) query = query.eq("contract_id", contractId);

        const { data, error } = await query;
        if (error) {
            console.error("Export receipts:", error);
            return NextResponse.json(
                { error: "خطا در دریافت داده" },
                { status: 500 },
            );
        }

        let filtered = data || [];
        if (q) {
            const ql = q.toLowerCase();
            filtered = filtered.filter((r) => {
                const fullName = `${r.contracts?.profiles?.first_name ?? ""} ${
                    r.contracts?.profiles?.last_name ?? ""
                }`.toLowerCase();
                const cnum = String(
                    r.contracts?.contract_number ?? "",
                ).toLowerCase();
                const note = String(r.note ?? "").toLowerCase();
                return (
                    fullName.includes(ql) ||
                    cnum.includes(ql) ||
                    note.includes(ql)
                );
            });
        }

        const workbook = new ExcelJS.Workbook();
        workbook.creator = "Abadis";
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("وصولی‌ها", {
            views: [{ rightToLeft: true }],
        });

        sheet.columns = [
            { header: "ردیف", key: "row", width: 6 },
            { header: "مبلغ\n(ریال)", key: "amount", width: 18 },
            { header: "روش پرداخت", key: "method", width: 15 },
            { header: "بانک", key: "bank", width: 18 },
            { header: "شماره قرارداد", key: "contractNumber", width: 15 },
            { header: "نام مشتری", key: "customer", width: 20 },
            { header: "تاریخ پرداخت", key: "paymentDate", width: 18 },
            { header: "توضیحات", key: "note", width: 35 },
            { header: "ثبت‌کننده", key: "creator", width: 20 },
            { header: "تاریخ ثبت", key: "createdAt", width: 18 },
        ];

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

        filtered.forEach((r, idx) => {
            sheet.addRow({
                row: idx + 1,
                amount: Number(r.amount ?? 0),
                method: METHOD_LABEL[r.method] || r.method || "—",
                bank: BANK_LABEL[r.bank] || r.bank || "—",
                contractNumber: r.contracts?.contract_number ?? "—",
                customer:
                    `${r.contracts?.profiles?.first_name ?? ""} ${
                        r.contracts?.profiles?.last_name ?? ""
                    }`.trim() || "—",
                paymentDate: formatPersianDateTime(r.payment_date),
                note: r.note ?? "—",
                creator:
                    `${r.creator?.first_name ?? ""} ${
                        r.creator?.last_name ?? ""
                    }`.trim() || "—",
                createdAt: formatPersianDateTime(r.created_at),
            });
        });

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

            const amountCell = row.getCell(2);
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
                "Content-Disposition": 'attachment; filename="receipts.xlsx"',
            },
        });
    } catch (err) {
        console.error("Export receipts route:", err);
        return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
    }
}
