// lib/printProforma.js
const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFa = (s) => String(s ?? "").replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
const esc = (s) =>
    String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const STATUS_LABEL = {
    pending: { label: "در انتظار تایید", color: "#f59e0b", bg: "#fef3c7" },
    approved: { label: "تاییدشده", color: "#10b981", bg: "#d1fae5" },
    rejected: { label: "ردشده", color: "#ef4444", bg: "#fee2e2" },
    cancelled: { label: "ابطال‌شده", color: "#64748b", bg: "#e2e8f0" },
};

function fmtRial(n) {
    if (n === null || n === undefined) return "—";
    return toFa(Number(n).toLocaleString("en-US"));
}

function fmtDate(d) {
    if (!d) return "—";
    try {
        return toFa(
            new Intl.DateTimeFormat("fa-IR", {
                calendar: "persian",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                timeZone: "Asia/Tehran",
            }).format(new Date(d)),
        );
    } catch {
        return "—";
    }
}

function fmtTime(d) {
    if (!d) return "—";
    try {
        return toFa(
            new Intl.DateTimeFormat("fa-IR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Tehran",
            }).format(new Date(d)),
        );
    } catch {
        return "—";
    }
}

export function printProforma(proforma, items = []) {
    const logoUrl = "/Abadis-raw-black.png";
    const now = new Date();
    const printDate = fmtDate(now);
    const printTime = fmtTime(now);

    const status = STATUS_LABEL[proforma.status] || {
        label: proforma.status,
        color: "#64748b",
        bg: "#e2e8f0",
    };

    const proformaNumber = proforma.proforma_number
        ? toFa(proforma.proforma_number)
        : "—";

    const itemsSum = items.reduce(
        (s, it) =>
            s +
            Math.max(
                0,
                (Number(it.unit_price || 0) - Number(it.discount || 0)) *
                    Number(it.quantity || 0),
            ),
        0,
    );

    const hasVat = proforma.vat === true;
    const vatAmount = hasVat ? Math.round(itemsSum * 0.1) : 0;
    const totalAmount = itemsSum + vatAmount;

    const itemsRows = items
        .map((it) => {
            const unitPrice = Number(it.unit_price || 0);
            const qty = Number(it.quantity || 0);
            const discount = Number(it.discount || 0);
            const finalPrice = Math.max(0, (unitPrice - discount) * qty);
            return `
                <tr>
                    <td>${esc(it.title)}</td>
                    <td>${toFa(qty)}</td>
                    <td>${fmtRial(unitPrice)}</td>
                    <td>${fmtRial(discount)}</td>
                    <td>${fmtRial(finalPrice)}</td>
                </tr>
            `;
        })
        .join("");

    const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<title>پیش‌فاکتور شماره ${proformaNumber}</title>
<style>
    @page { size: A4; margin: 14mm 12mm; }
    * { box-sizing: border-box; }
    html, body {
        margin: 0;
        padding: 0;
        height: 100%;
    }
    body {
        font-family: Tahoma, "Segoe UI", sans-serif;
        font-size: 11px;
        line-height: 1.8;
        color: #111;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
    }
    .watermark {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 140mm;
        opacity: 0.1;
        z-index: 0;
        pointer-events: none;
    }
    .content {
        position: relative;
        z-index: 1;
        flex: 1;
        display: flex;
        flex-direction: column;
    }
    .main {
        flex: 1;
    }
    .head {
        text-align: center;
        border-bottom: 2px solid #111;
        padding-bottom: 10px;
        margin-bottom: 12px;
    }
    .head h1 {
        font-size: 28px;
        font-weight: bold;
        margin: 6px 0 4px;
        letter-spacing: 1px;
    }
    .head .company { font-size: 13px; font-weight: bold; margin-bottom: 4px; }
    .head .meta {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: #444;
        margin-top: 8px;
    }
    .status-badge {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: bold;
        border: 1px solid ${status.color};
        background: ${status.bg};
        color: ${status.color};
        margin: 8px 0;
    }
    .parties {
        display: flex;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 14px;
    }
    .party {
        flex: 1;
        border: 1px solid #999;
        padding: 8px 10px;
        border-radius: 4px;
    }
    .party h3 {
        font-size: 11px;
        margin: 0 0 4px;
        padding-bottom: 3px;
        border-bottom: 1px solid #ddd;
    }
    .party p { margin: 2px 0; font-size: 10px; }
    h2 {
        font-size: 16px;
        margin: 12px 0 5px;
        padding: 3px 6px;
        border-right: 3px solid #111;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 5px 0;
        font-size: 10.5px;
    }
    th, td {
        border: 1px solid #111;
        padding: 5px 6px;
        text-align: center;
    }
    th { background: #eaeaea; font-weight: bold; }
    tfoot td { font-weight: bold; background: #f7f7f7; }
    .signs {
        display: flex;
        justify-content: space-between;
        gap: 40px;
        margin-top: auto;
        padding-top: 40px;
    }
    .sign-box {
        flex: 1;
        text-align: center;
        font-size: 11px;
        padding: 20px 0;
    }
    .footer {
        margin-top: 20px;
        padding-top: 6px;
        border-top: 1px solid #999;
        font-size: 9.5px;
        text-align: center;
        color: #444;
    }
    @media print {
    * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
        html, body { height: 100%; }
        .content { min-height: 100%; }
        .signs { page-break-inside: avoid; }
        .footer { page-break-inside: avoid; }
    }
</style>
</head>
<body>
    <img class="watermark" src="${logoUrl}" alt="" />
    <div class="content">
        <div class="main">
            <div class="head">
                <div class="company">شرکت درخشان آبادیس آسانبر</div>
                <h1>پیش‌فاکتور</h1>
                <div class="meta">
                    <span><strong>شماره:</strong> ${proformaNumber}</span>
                    <span><strong>تاریخ چاپ:</strong> ${printDate} — ساعت ${printTime}</span>
                </div>
            </div>

            <div style="text-align: center;">
                <span class="status-badge">وضعیت: ${status.label}</span>
            </div>

            <div class="parties">
                <div class="party">
                    <h3>مشخصات پیمانکار</h3>
                    <p><strong>نام:</strong> درخشان آبادیس آسانبر</p>
                    <p><strong>نشانی:</strong> مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰</p>
                    <p><strong>تلفن:</strong> ${toFa("09151242154")} — ${toFa(
        "09339095534",
    )}</p>
                </div>
                <div class="party">
                    <h3>مشخصات کارفرما</h3>
                    <p><strong>نام و نام خانوادگی:</strong> ${esc(
                        proforma.customer_name || "—",
                    )}</p>
                    <p><strong>تلفن تماس:</strong> ${toFa(
                        proforma.customer_phone || "—",
                    )}</p>
                    <p><strong>نشانی:</strong> ${esc(
                        proforma.address || "—",
                    )}</p>
                </div>
            </div>

            <h2>شرح کالا / خدمات</h2>
            <table>
                <thead>
                    <tr>
                        <th style="width: 42%;">شرح</th>
                        <th>تعداد</th>
                        <th>قیمت واحد (ریال)</th>
                        <th>تخفیف واحد (ریال)</th>
                        <th>مبلغ نهایی (ریال)</th>
                    </tr>
                </thead>
                <tbody>
                    ${
                        itemsRows ||
                        `<tr><td colspan="5">آیتمی ثبت نشده</td></tr>`
                    }
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="4" style="text-align: right;">جمع کل (ریال)</td>
                        <td>${fmtRial(itemsSum)}</td>
                    </tr>
                    ${
                        hasVat
                            ? `<tr>
                        <td colspan="4" style="text-align: right;">ارزش افزوده (۱۰٪)</td>
                        <td>${fmtRial(vatAmount)}</td>
                    </tr>
                    <tr>
                        <td colspan="4" style="background:#000 ; color:#fff ; text-align: right;">مبلغ نهایی با ارزش افزوده</td>
                        <td style="background:#000 ; color:#fff ">${fmtRial(
                            totalAmount,
                        )}</td>
                    </tr>`
                            : ""
                    }
                </tfoot>
            </table>
        </div>

        <div class="signs">
            <div class="sign-box">
                مهر و امضا پیمانکار<br/><br/>
                درخشان آبادیس آسانبر
            </div>
            <div class="sign-box">
                مهر و امضا کارفرما<br/><br/>
                ${esc(proforma.customer_name || "")}
            </div>
        </div>

        <div class="footer">
            abadis.elev@gmail.com
            <br/>
            تاریخ چاپ: ${printDate} — ساعت ${printTime}
        </div>
    </div>
</body>
</html>`;

    // ✅ پنجره‌ی جدید — URL چاپ‌شده about:blank (نه /dashboard/proforma)
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        alert("لطفاً popup را برای پرینت فعال کنید.");
        return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.onload = () => {
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            setTimeout(() => printWindow.close(), 60000);
        }, 300);
    };
}
