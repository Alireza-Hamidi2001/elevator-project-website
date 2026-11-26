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

    const logoUrl = logo?.src ?? logo;

    const rowsHtml = (invoice.invoice_items ?? [])
        .map(
            (it, i) => `
            <tr>
                <td>${i + 1}</td>
                <td class="desc">${escapeHtml(it.description)}</td>
                <td>${fmtMoney(it.price)}</td>
                <td>${fmtMoney(it.discount)}</td>
                <td>${fmtMoney(it.final_price)}</td>
            </tr>`,
        )
        .join("");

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
  }
  .page {
    position: relative;
    width: 100%;
    min-height: 297mm;
    padding: 12mm;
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
    background-size: 70% auto;
    opacity: 0.06;
    z-index: 0;
    pointer-events: none;
  }

  .page > * { position: relative; z-index: 1; }

  .header {
    text-align: center;
    border-bottom: 2px solid #000;
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .header h1 {
    font-size: 34px;
    font-weight: 900;
    letter-spacing: 0.5px;
    margin: 0 0 10px;
    color: #0b0b0b;
  }

  .meta {
    display: flex;
    justify-content: center;
    gap: 40px;
    font-size: 13px;
  }
  .meta .col {
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: center;
  }
  .meta .label { color: #555; font-size: 11px; }
  .meta .value { font-weight: 600; font-size: 13px; }

  .customer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    margin-bottom: 12px;
  }
  .customer .name { font-size: 16px; font-weight: 800; }
  .customer .name .prefix {
    font-weight: 700;
    font-size: 14px;
    color: #333;
    margin-left: 6px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    background: rgba(255,255,255,0.85);
  }
  th, td {
    border: 1px solid #000;
    padding: 8px 9px;
    text-align: center;
    vertical-align: middle;
  }
  th { background: #f0f0f0; font-weight: 700; }
  td.desc { text-align: right; }
  tfoot td { font-weight: 700; background: #f7f7f7; }

  .signatures {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    margin-top: 60px;
    font-size: 13px;
    page-break-inside: avoid;
  }
  .sig {
    width: 45%;
    text-align: center;
  }
  .sig .title {
    font-weight: 700;
    margin-bottom: 70px;   /* فضای خالی برای امضا و مهر، بدون نقطه‌چین */
  }

  /* فوتر به پایین‌ترین نقطه صفحه چسبیده */
  .footer {
    margin-top: auto;          /* به انتهای flex هل داده می‌شود */
    padding-top: 10px;
    border-top: 1px solid #bbb; /* خط کم‌رنگ جداکننده */
    text-align: center;
    font-size: 12px;
    color: #333;
    line-height: 1.8;
  }

  @media print {
    table { page-break-inside: auto; }
    tr { page-break-inside: avoid; page-break-after: auto; }
  }
</style>
</head>
<body>
  <div class="page">

    <div class="header">
      <h1>درخشان آبادیس آسانبر</h1>
      <div class="meta">
        <div class="col">
          <span class="label">تاریخ</span>
          <span class="value">${escapeHtml(invoice.issued_date ?? "—")}</span>
        </div>
        <div class="col">
          <span class="label">ساعت</span>
          <span class="value">${escapeHtml(invoice.issued_time ?? "—")}</span>
        </div>
      </div>
    </div>

    <div class="customer">
      <div class="name">
        <span class="prefix">آقای / خانم :</span>
        ${escapeHtml(customerName)}
      </div>
      <div>تلفن: ${customerPhone}</div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:40px">#</th>
          <th>شرح</th>
          <th style="width:120px">قیمت</th>
          <th style="width:110px">تخفیف</th>
          <th style="width:130px">قیمت نهایی</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="3">جمع کل</td>
          <td>${fmtMoney(invoice.total_discount)}</td>
          <td>${fmtMoney(invoice.grand_total)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="signatures">
      <div class="sig">
        <div class="title">امضای مشتری</div>
      </div>
      <div class="sig">
        <div class="title">امضا و مهر مدیر</div>
      </div>
    </div>

    <div class="footer">
      <div>درخشان آبادیس آسانبر</div>
      <div>مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰</div>
      <div>تلفن: ${toFaDigits("5155220420")}</div>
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
