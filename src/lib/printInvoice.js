// lib/printInvoice.js
const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
import logo from "./../app/public/Abadis-raw-black.png";

function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

function fmtMoney(n) {
    return toFaDigits(Number(n || 0).toLocaleString("en-US"));
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

export function printInvoice(invoice, customer) {
    const customerName =
        `${customer?.first_name ?? ""} ${customer?.last_name ?? ""}`.trim() ||
        "—";
    const customerPhone = customer?.phone ? toFaDigits(customer.phone) : "—";
    const customerAddress = customer?.address
        ? escapeHtml(customer.address)
        : "—";

    const logoUrl = logo?.src ?? logo;

    // ردیف‌های جدول (بدون ستون شماره)
    const rowsHtml = (invoice.invoice_items ?? [])
        .map(
            (it) => `
            <tr>
                <td class="desc">${escapeHtml(it.description)}</td>
                <td>۱</td>
                <td>${fmtMoney(it.price)}</td>
                <td>${fmtMoney(it.discount)}</td>
                <td>${fmtMoney(it.final_price)}</td>
            </tr>`,
        )
        .join("");

    // اگر تعداد ردیف‌ها کم بود، چند ردیف خالی برای زیبایی اضافه کن (اختیاری)
    // برای سادگی و مطابقت با نمونه، فقط ردیف‌های واقعی چاپ می‌شوند.

    const html = `
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    font-family: "Vazirmatn", Tahoma, sans-serif;
    color: #111;
    background: #fff;
    font-size: 12px;
  }
  .page {
    position: relative;
    width: 100%;
    min-height: 297mm;
    padding: 10mm;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* واترمارک لوگو */
  .page::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: url("${logoUrl}");
    background-repeat: no-repeat;
    background-position: center center;
    background-size: 60% auto;
    opacity: 0.05;
    z-index: 0;
    pointer-events: none;
  }

  .page > * { position: relative; z-index: 1; }

  /* ---------- سربرگ ---------- */
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 2px solid #000;
    padding-bottom: 10px;
    margin-bottom: 12px;
  }
  .top-header .company-name {
    font-size: 26px;
    font-weight: 900;
    margin: 0;
    color: #0b0b0b;
  }
  .top-header .datetime {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    text-align: left;
  }
  .top-header .datetime .label { color: #555; }
  .top-header .datetime .value { font-weight: 700; }

  /* ---------- جعبه‌های اطلاعات ---------- */
  .box {
    border: 1px solid #000;
    margin-bottom: 8px;
  }
  .box-title {
    background: #f00;
    border-bottom: 1px solid #000;
    padding: 4px 8px;
    font-weight: 700;
    font-size: 12px;
    text-align: center;
  }
  .box-body {
    padding: 8px 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .field {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .field .label { color: #333; }
  .field .value { font-weight: 500; }
  .field .value.bold { font-weight: 800; font-size: 14px; }

  /* ---------- جدول ---------- */
  .items-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 8px;
    font-size: 12px;
  }
  .items-table th,
  .items-table td {
    border: 1px solid #000;
    padding: 6px 8px;
    text-align: center;
    vertical-align: middle;
    height: 30px;
  }
  .items-table th {
    background: #f0f0f0;
    font-weight: 700;
  }
  .items-table td.desc { text-align: right; }

  .items-table tfoot td {
    font-weight: 700;
    background: #f7f7f7;
  }

  /* ---------- توضیحات ---------- */
  .notes {
    border: 1px solid #000;
    border-top: none;
    padding: 8px 12px;
    min-height: 50px;
    font-size: 12px;
  }

  /* ---------- امضاها ---------- */
  .signatures {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-top: 16px;
    page-break-inside: avoid;
  }
  .sig-box {
    flex: 1;
    padding: 8px 12px 40px;
    font-size: 12px;
    text-align: center;
    font-weight: 700;
    min-height: 90px;
  }

  @media print {
    .items-table tr { page-break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="page">

    <!-- سربرگ -->
    <div class="top-header">
      <h1 class="company-name">درخشان آبادیس آسانبر</h1>
      <div class="datetime">
        <div><span class="label">زمان:</span> <span class="value">${escapeHtml(
            invoice.issued_time ?? "—",
        )}</span></div>
        <div><span class="label">تاریخ:</span> <span class="value">${escapeHtml(
            invoice.issued_date ?? "—",
        )}</span></div>
      </div>
    </div>

    <!-- مشخصات شرکت -->
    <div class="box">
      <div class="box-title">مشخصات شرکت</div>
      <div class="box-body">
        <div class="field">
          <span class="label">نام شرکت:</span>
          <span class="value bold">درخشان آبادیس آسانبر</span>
        </div>
        <div class="field">
          <span class="label">آدرس:</span>
          <span class="value">مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰</span>
        </div>
        <div class="field">
          <span class="label">تلفن:</span>
          <span class="value">${toFaDigits("5155220420")}</span>
        </div>
      </div>
    </div>

    <!-- مشخصات خریدار -->
    <div class="box">
      <div class="box-title" style="background:#f00">مشخصات کاربر</div>
      <div class="box-body">
        <div class="field">
          <span class="label">نام و نام خانوادگی:</span>
          <span class="value bold">${escapeHtml(customerName)}</span>
        </div>
        <div class="field">
          <span class="label">آدرس:</span>
          <span class="value">${customerAddress}</span>
        </div>
        <div class="field">
          <span class="label">تلفن:</span>
          <span class="value bold">${customerPhone}</span>
        </div>
      </div>
    </div>

    <!-- مشخصات (جدول اقلام) -->
    <div class="box-title" style="margin-top: 10px; border: 1px solid #000; border-bottom: none;">مشخصات</div>
    <table class="items-table">
      <thead>
        <tr>
          <th>شرح کالا یا خدمات</th>
          <th style="width:60px">تعداد</th>
          <th style="width:110px">مبلغ واحد (ریال)</th>
          <th style="width:100px">تخفیف (ریال)</th>
          <th style="width:120px">مبلغ کل (ریال)</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="4" style="text-align: left; padding-left: 12px;">جمع کل (ریال)</td>
          <td>${fmtMoney(invoice.grand_total)}</td>
        </tr>
      </tfoot>
    </table>

    <!-- توضیحات -->
    <div class="notes">
      <strong>توضیحات:</strong>
    </div>

    <!-- امضاها -->
    <div class="signatures">
      <div class="sig-box">مهر و امضا شرکت / مدیرعامل</div>
      <div class="sig-box">امضا مشتری</div>
    </div>

  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    const cleanup = () => {
        setTimeout(() => {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 500);
    };

    iframe.onload = () => {
        try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        } finally {
            cleanup();
        }
    };
}
