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
    const signUrl = "/sign.png";
    const qrcode = "/qrcode.png";
    const now = new Date();
    const printDate = fmtDate(now);
    const printTime = fmtTime(now);

    const isFree = proforma.is_free === true || !proforma.contract_id;
    const isApproved = proforma.status === "approved";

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
        .map((it, idx) => {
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
                    <td>${toFa(idx + 1)}</td>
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
    /* فضای سمت راست کمی بیشتر برای پانچ/دوخت */
    @page { size: A4; margin: 12mm 18mm 12mm 12mm; }
    * { box-sizing: border-box; }
    html, body {
        margin: 0;
        padding: 0;
        height: 100%;
    }
    body {
        font-family: Tahoma, "Segoe UI", sans-serif;
        font-size: 11px;
        line-height: 1.7;
        color: #111;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        position: relative;
        padding-right: 3mm;
    }
    .watermark {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 180mm;
        opacity: 0.10;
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
        border-bottom: 2px solid #1d4ed8;
        padding-bottom: 6px;
        margin-bottom: 6px;
        min-height: 95px;
    }
    .head .logo {
        position: absolute;
        top: 0;
        left: 0;
        width: 90px;
        height: 90px;
        object-fit: contain;
    }
    .head .qrcode {
        position: absolute;
        top: 0;
        right: 0;
        width: 90px;
        height: 90px;
        object-fit: contain;
    }
    .head h1 {
        font-size: 15px;
        font-weight: bold;
        margin: 0 0 1px;
        letter-spacing: 1px;
        color: #1e3a8a;
    }
    .head .company {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 1px;
        color: #1e3a8a;
    }
    .head .company-en {
        font-size: 10px;
        font-weight: normal;
        letter-spacing: 0.5px;
        color: #1d4ed8;
        direction: ltr;
        font-family: "Segoe UI", Arial, sans-serif;
        margin-bottom: 2px;
    }
    .head .meta {
        display:flex;
        justify-content:space-between;
        font-size: 9px;
        color: #444;
        margin-top: 26px;
        gap: 10px;
    }
    .informBox {
        display:flex;
        gap: 4px;
    }
    .status-badge {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 3px;
        font-size: 10px;
        font-weight: bold;
        border: 1px solid ${status.color};
        background: ${status.bg};
        color: ${status.color};
        margin: 4px 0;
    }
    .free-badge {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 3px;
        font-size: 10px;
        font-weight: bold;
        border: 1px solid #1d4ed8;
        background: #dbeafe;
        color: #1d4ed8;
        margin: 4px 0;
    }
    .parties {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        margin: 10px 0;
    }
    .party {
        flex: 1;
        border: 1.5px solid #1d4ed8;
        padding: 6px 8px;
        border-radius: 4px;
        background: rgba(255,255,255,0.55);
    }
    .party h3 {
        font-size: 10px;
        margin: 0 0 3px;
        padding-bottom: 2px;
        border-bottom: 1px solid #bfdbfe;
        color: #1e3a8a;
    }
    .party p { margin: 1px 0; font-size: 9.5px; }
    .party .bank-row {
        margin: 2px 0;
        font-size: 9px;
        line-height: 1.5;
    }
    .party .bank-row .strong {
        font-weight: bold;
        color: #1e3a8a;
    }
    .party .bank-sep {
        border-top: 1px dashed #bfdbfe;
        margin: 4px 0;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 24px 0;
        font-size: 10px;
        border-top: 2px solid #1d4ed8;
    }
    th, td {
        border: 1px solid #1d4ed8;
        padding: 4px 5px;
        text-align: center;
        background: transparent;
    }
    th {
        background: rgba(29, 78, 216, 0.10);
        font-weight: bold;
        color: #1e3a8a;
    }
    tbody td {
        background: transparent;
    }
    tfoot td {
        font-weight: bold;
        background: transparent;
        color: #1e3a8a;
    }
    tfoot tr:last-child td {
        font-size: 12px;
        font-weight: bold;
        color: #1e3a8a;
        background: rgba(29, 78, 216, 0.08);
        border-top: 2px solid #1d4ed8;
        border-bottom: 2px solid #1d4ed8;
    }
    /* باکس مهر و امضا: پیمانکار به راست، کارفرما به چپ، با فاصله‌ی ۴۰px از لبه‌ها */
    .signs {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
        width: 100%;
        margin: 0 auto;
        margin-top: auto;
        padding: 30px 40px 0;
    }
    .sign-box {
        flex: 1 1 0;
        min-width: 0;
        font-size: 10px;
        padding: 16px 0;
        box-sizing: border-box;
    }
    .sign-box-1 {
        position: relative;
        text-align: right;
    }
    .sign-box-2 {
        text-align: left;
    }
    .sign-logo{
        position:absolute;
        width:125px;
        height:125px;
        top:-45px;
        right:70px;
    }
    .footer {
        margin-top: 14px;
        padding-top: 6px;
        border-top: 1px solid #1d4ed8;
        font-size: 10px;
        text-align: center;
        color: #444;
        line-height: 1.8;
    }
    .footer .row {
        margin: 1px 0;
    }
    .footer .label {
        font-weight: bold;
        color: #1e3a8a;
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
                <div class="company-en">Elevator , Escalator , Parking Systems & Smart Building</div>
                <div class="meta">
                    <div class="informBox">
                        <span>پیش‌فاکتور شماره ${proformaNumber} / </span>
                        ${
                            contractNumber
                                ? `<span>شماره قرارداد: ${contractNumber}</span>`
                                : ""
                        }
                    </div>
                    <span><strong>تاریخ چاپ:</strong> ${printDate} — ساعت ${printTime}</span>
                </div>
            </div>

            <div style="text-align: center;">
                ${
                    isFree
                        ? '<span class="free-badge">پیش‌فاکتور بدون قرارداد</span>'
                        : `<span class="status-badge">وضعیت: ${status.label}</span>`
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

            <table>
                <thead>
                    <tr>
                        <th style="width: 6%;">ردیف</th>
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
                        `<tr><td colspan="7">آیتمی ثبت نشده</td></tr>`
                    }
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="6" style="text-align: right;">جمع کل (ریال)</td>
                        <td>${fmtRial(itemsSum)}</td>
                    </tr>
                    <tr>
                        <td colspan="6" style="text-align: right;">کسر می‌گردد (ریال)</td>
                        <td>${fmtRial(roundingAmount)}</td>
                    </tr>
                    ${
                        hasVat
                            ? `<tr>
                        <td colspan="6" style="text-align: right;">ارزش افزوده (۱۰٪)</td>
                        <td>${fmtRial(vatAmount)}</td>
                    </tr>`
                            : ""
                    }
                    <tr>
                        <td colspan="6" style="text-align: right;">مبلغ نهایی (ریال)</td>
                        <td>${fmtRial(totalAmount)} ریال</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <div class="signs">
            <div class="sign-box sign-box-1">
                ${
                    isApproved
                        ? `<img class="sign-logo" src="${signUrl}" alt="" />`
                        : ""
                }
                مهر و امضا پیمانکار<br/><br/>
            </div>
            <div class="sign-box sign-box-2">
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
