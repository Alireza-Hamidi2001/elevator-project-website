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

const ITEM_TYPE_LABEL = {
    service: "خدمات",
    part: "قطعه",
    periodic_service: "سرویس دوره‌ای",
};

function fmtRial(n) {
    if (n === null || n === undefined) return "—";
    const num = Number(n);
    if (!Number.isFinite(num)) return "—";
    return toFa(num.toLocaleString("en-US"));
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
    const qrcode = "/qrcode.png";
    const now = new Date();
    const printDate = fmtDate(now);
    const printTime = fmtTime(now);

    const isFree = proforma.is_free === true || !proforma.contract_id;

    const status = STATUS_LABEL[proforma.status] || {
        label: proforma.status,
        color: "#64748b",
        bg: "#e2e8f0",
    };

    const proformaNumber = proforma.proforma_number
        ? isFree
            ? `آزاد ${toFa(proforma.proforma_number)}`
            : toFa(proforma.proforma_number)
        : "—";

    const contractNumber =
        !isFree && proforma.contract_number
            ? toFa(proforma.contract_number)
            : null;

    // مشتری
    const customerName = isFree
        ? proforma.free_customer_name || "—"
        : proforma.customer_name || "—";
    const customerPhone = isFree
        ? proforma.free_customer_phone || "—"
        : proforma.customer_phone || "—";
    const customerAddress = isFree
        ? proforma.free_customer_address || "—"
        : proforma.address || "—";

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

    const roundingAmount = Math.max(
        0,
        Number(proforma.rounding_adjustment ?? 0),
    );
    const afterRounding = Math.max(0, itemsSum - roundingAmount);
    const vatAmount = hasVat ? Math.round(afterRounding * 0.1) : 0;
    const totalAmount = afterRounding + vatAmount;

    const itemsRows = items
        .map((it) => {
            const unitPrice = Number(it.unit_price || 0);
            const qty = Number(it.quantity || 0);
            const discount = Number(it.discount || 0);
            const finalPrice = Math.max(0, (unitPrice - discount) * qty);
            const typeLabel = ITEM_TYPE_LABEL[it.item_type] || "";
            const title = it.title || "";
            const desc = typeLabel
                ? title
                    ? `${typeLabel} - ${title}`
                    : typeLabel
                : title || "—";
            return `
                <tr>
                    <td>${esc(desc)}</td>
                    <td>${toFa(qty)}</td>
                    <td>${esc(it.unit || "—")}</td>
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
        position: relative;
        text-align: center;
        border-bottom: 2px solid #111;
        padding-bottom: 10px;
        margin-bottom: 12px;
        min-height: 70px;
    }
    .head .logo {
        position: absolute;
        top: 0;
        left: 0;
        width: 80px;
        height: 80px;
        object-fit: contain;
    }
    .head .qrcode {
        position: absolute;
        top: 0;
        right: 0;
        width: 80px;
        height: 80px;
        object-fit: contain;
    }
    .head h1 {
        font-size: 20px;
        font-weight: bold;
        margin: 0 0 2px;
        letter-spacing: 1px;
    }
    .head .company {
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 2px;
    }
    .head .company-en {
        font-size: 12px;
        font-weight: normal;
        letter-spacing: 0.5px;
        color: #444;
        direction: ltr;
        font-family: "Segoe UI", Arial, sans-serif;
        margin-bottom: 4px;
    }
    .head .meta {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: #444;
        margin-top: 8px;
        gap: 12px;
        flex-wrap: wrap;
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
    .free-badge {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: bold;
        border: 1px solid #1d4ed8;
        background: #dbeafe;
        color: #1d4ed8;
        margin: 8px 4px 8px 0;
    }
    .parties {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        margin: 20px 10px;
        padding: 10px
    }
    .party {
        flex: 1;
        border: 2px solid #888;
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
    .party .bank-row {
        margin: 3px 0;
        font-size: 9.5px;
        line-height: 1.6;
    }
    .party .bank-row .strong {
        font-weight: bold;
    }
    .party .bank-sep {
        border-top: 1px dashed #ccc;
        margin: 5px 0;
    }
    h2 {
        font-size: 16px;
        margin: 12px 0 5px;
        padding: 3px 6px;
        border-right: 3px solid #111;
    }
    table {
        width: 95%;
        border-collapse: collapse;
        margin: 5px auto;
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
        padding-top: 8px;
        border-top: 1px solid #999;
        font-size: 9px;
        text-align: center;
        color: #444;
        line-height: 1.9;
    }
    .footer .row {
        margin: 1px 0;
    }
    .footer .label {
        font-weight: bold;
        color: #222;
    }
    .footer .en {
        direction: ltr;
        font-family: "Segoe UI", Arial, sans-serif;
        unicode-bidi: embed;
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
                <img class="logo" src="${logoUrl}" alt="لوگو" />
                <img class="qrcode" src="${qrcode}" alt="کیو آر کد" />
                <h1>پیش‌فاکتور</h1>
                <div class="company">شرکت درخشان آبادیس آسانبر</div>
                <div class="company-en">Elevator , Escalator , Parking Systems , Smart Building</div>
                <div class="meta">
                    <span>پیش‌فاکتور شماره ${proformaNumber}</span>
                    ${
                        contractNumber
                            ? `<span>شماره قرارداد: ${contractNumber}</span>`
                            : ""
                    }
                    <span><strong>تاریخ چاپ:</strong> ${printDate} — ساعت ${printTime}</span>
                </div>
            </div>

            <div style="text-align: center;">
                    ${
                        isFree ? (
                            "<span></span>"
                        ) : (
                            <span class="status-badge">
                                وضعیت: `${status.label}`
                            </span>
                        )
                    }
                ${
                    isFree
                        ? '<span class="free-badge">پیش‌فاکتور بدون قرارداد</span>'
                        : ""
                }
            </div>

            <div class="parties">
                <div class="party">
                    <h3>مشخصات کارفرما</h3>
                    <p><strong>نام و نام خانوادگی:</strong> ${esc(
                        customerName,
                    )}</p>
                    <p><strong>تلفن تماس:</strong> ${toFa(customerPhone)}</p>
                    <p><strong>نشانی:</strong> ${esc(customerAddress)}</p>
                </div>
                <div class="party">
                    <h3>اطلاعات بانکی</h3>
                    <div class="bank-row">
                        <span class="strong">بانک پاسارگاد</span> بنام
                        <span class="strong">درخشان آبادیس آسانبر</span><br/>
                        شماره شبا: <span dir="ltr" class="en">${toFa(
                            "IR   6405    7010    0711    0146    2208    5001",
                        )}</span><br/>
                        شماره کارت: <span dir="ltr" class="en">${toFa(
                            "5022   2988   0055   0165",
                        )}</span>
                    </div>
                    <div class="bank-sep"></div>
                    <div class="bank-row">
                        <span class="strong">بانک رسالت</span> بنام
                        <span class="strong">بهزاد حمیدی</span><br/>
                        شماره شبا: <span dir="ltr" class="en">${toFa(
                            "IR   7207    0000    1000    1190    8422    6001",
                        )}</span><br/>
                        شماره کارت: <span dir="ltr" class="en">${toFa(
                            "5041   7210   9723   0602",
                        )}</span>
                    </div>
                </div>
            </div>

            <h2>شرح کالا / خدمات</h2>
            <table>
                <thead>
                    <tr>
                        <th style="width: 34%;">شرح</th>
                        <th>تعداد</th>
                        <th>واحد</th>
                        <th>قیمت واحد (ریال)</th>
                        <th>تخفیف واحد (ریال)</th>
                        <th>مبلغ نهایی (ریال)</th>
                    </tr>
                </thead>
                <tbody>
                    ${
                        itemsRows ||
                        `<tr><td colspan="6">آیتمی ثبت نشده</td></tr>`
                    }
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="5" style="text-align: right;">جمع کل (ریال)</td>
                        <td>${fmtRial(itemsSum)}</td>
                    </tr>
                    <tr>
                        <td colspan="5" style="text-align: right;">کسر می‌گردد (ریال)</td>
                        <td>${fmtRial(roundingAmount)}</td>
                    </tr>
                    <tr>
                        <td colspan="5" style="text-align: right;">مبلغ پس از کسر (ریال)</td>
                        <td>${fmtRial(afterRounding)}</td>
                    </tr>
                    ${
                        hasVat
                            ? `<tr>
                        <td colspan="5" style="text-align: right;">ارزش افزوده (۱۰٪)</td>
                        <td>${fmtRial(vatAmount)}</td>
                    </tr>`
                            : ""
                    }
                    <tr>
                        <td colspan="5" style="background:#000 ; color:#fff ; text-align: right;">مبلغ نهایی</td>
                        <td style="background:#000 ; color:#fff ">${fmtRial(
                            totalAmount,
                        )}</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <div class="signs">
            <div class="sign-box">
                مهر و امضا پیمانکار<br/><br/>
                درخشان آبادیس آسانبر
            </div>
            <div class="sign-box">
                امضا کارفرما<br/><br/>
            </div>
        </div>

        <div class="footer">
            <div class="row">
                <span class="label">دفتر مرکزی:</span> مشهد، خیابان صاحب‌الزمان، صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰
                &nbsp;|&nbsp;
                <span class="label">دفتر فنی:</span> مشهد، میدان آزادی
            </div>
            <div class="row">
                <span class="label">تلفن:</span> ${toFa("09043241950")}
                &nbsp;|&nbsp;
                <span class="label">ایمیل:</span> <span class="en">abadis.elev@gmail.com</span>
                &nbsp;|&nbsp;
                <span class="label">وب‌سایت:</span> <span class="en">www.abadis-elevator.com</span>
            </div>
        </div>
    </div>
</body>
</html>`;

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
