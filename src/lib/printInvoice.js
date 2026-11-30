// lib/printInvoice.js
import logo from "./../app/public/Abadis-raw-black.png";

/* ------------------------------------------------------------------ */
/*  تنظیمات ثابت شرکت                                                  */
/* ------------------------------------------------------------------ */
const COMPANY = {
    name: "درخشان آبادیس آسانبر",
    address: "مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰",
    phone: "5155220420",
    cardNumber: "",
    cardOwner: "",
    sheba: "",
};

const METHOD_LABELS = {
    cash: "نقد",
    card: "کارت به کارت",
    cheque: "چک",
    transfer: "حواله",
};

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/* ------------------------------------------------------------------ */
/*  ابزارها                                                            */
/* ------------------------------------------------------------------ */
function toFaDigits(input) {
    return String(input ?? "").replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

function fmtMoney(n) {
    return toFaDigits(Number(n || 0).toLocaleString("en-US")).replace(
        /,/g,
        "٬",
    );
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function ltr(html) {
    return `<span class="ltr">${html}</span>`;
}

function formatCard(num) {
    return toFaDigits(
        String(num)
            .replace(/\D/g, "")
            .replace(/(\d{4})(?=\d)/g, "$1 "),
    );
}

function formatDateFa(dateStr) {
    if (!dateStr) return "—";
    try {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return "—";
        return toFaDigits(
            d.toLocaleDateString("fa-IR", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
            }),
        );
    } catch {
        return "—";
    }
}

function field(label, value, cls = "") {
    return `
        <div class="row">
            <span class="k">${label}:</span>
            <span class="v ${cls}">${value}</span>
        </div>`;
}

function buildHtml(invoice, customer, options, logoUrl) {
    const items = invoice.invoice_items ?? [];

    const customerName =
        `${customer?.first_name ?? ""} ${customer?.last_name ?? ""}`.trim() ||
        "—";
    const customerPhone = customer?.phone
        ? ltr(toFaDigits(escapeHtml(customer.phone)))
        : "—";
    const customerAddress = customer?.address
        ? escapeHtml(customer.address)
        : "—";

    /* ---------- محاسبات ---------- */
    const subtotal = items.reduce(
        (s, it) => s + Number(it.price || 0) * Number(it.quantity ?? 1),
        0,
    );
    const discountTotal = items.reduce(
        (s, it) => s + Number(it.discount || 0),
        0,
    );
    const total = Number(invoice.grand_total ?? 0);

    const hasPayments = Array.isArray(invoice.payments);
    const payments = hasPayments ? invoice.payments : [];
    const paid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const remaining = total - paid;

    let statusKey = "unpaid";
    let statusText = "پرداخت‌نشده";
    if (hasPayments && paid > 0) {
        if (remaining > 0) {
            statusKey = "partial";
            statusText = "نیمه‌پرداخت";
        } else {
            statusKey = "paid";
            statusText = "تسویه‌شده";
        }
    }

    /* ---------- نوار اطلاعات ---------- */
    const metaCells = [];
    const number = invoice.invoice_number ?? invoice.number;
    if (number != null && number !== "") {
        metaCells.push(["شماره فاکتور", toFaDigits(escapeHtml(number))]);
    }
    metaCells.push([
        "تاریخ",
        toFaDigits(escapeHtml(invoice.issued_date ?? "—")),
    ]);
    metaCells.push([
        "ساعت",
        toFaDigits(escapeHtml(invoice.issued_time ?? "—")),
    ]);
    if (invoice.due_date) {
        metaCells.push(["سررسید", toFaDigits(escapeHtml(invoice.due_date))]);
    }
    const metaHtml = metaCells
        .map(
            ([k, v]) => `
            <div class="cell">
                <span class="k">${k}</span>
                <span class="v">${v}</span>
            </div>`,
        )
        .join("");

    /* ---------- ردیف‌های جدول اقلام ---------- */
    const rowsHtml = items
        .map(
            (it) => `
            <tr>
                <td class="desc">${escapeHtml(it.description)}</td>
                <td>${toFaDigits(it.quantity ?? 1)}</td>
                <td>${fmtMoney(it.price)}</td>
                <td>${fmtMoney(it.discount)}</td>
                <td class="strong">${fmtMoney(it.final_price)}</td>
            </tr>`,
        )
        .join("");

    /* ---------- پرداخت‌ها (ستون‌بندی شده) ---------- */
    let paymentsHtml = "";
    if (hasPayments) {
        const payCards = payments
            .map(
                (p) => `
                <div class="payment-card">
                    <div class="pay-row-1">
                        <div class="pay-col">
                            <span class="pay-label">تاریخ</span>
                            <span class="pay-value">${formatDateFa(
                                p.payment_date,
                            )}</span>
                        </div>
                        <div class="pay-col">
                            <span class="pay-label">روش</span>
                            <span class="pay-value">${escapeHtml(
                                METHOD_LABELS[p.method] ?? p.method ?? "—",
                            )}</span>
                        </div>
                        <div class="pay-col">
                            <span class="pay-label">مبلغ (ریال)</span>
                            <span class="pay-value strong">${fmtMoney(
                                p.amount,
                            )}</span>
                        </div>
                    </div>
                    <div class="pay-row-2">
                        <span class="pay-label">توضیحات:</span>
                        <span class="pay-value">${escapeHtml(
                            p.note || "—",
                        )}</span>
                    </div>
                </div>`,
            )
            .join("");

        paymentsHtml = `
        <div class="card">
            <div class="bar">پرداخت‌ها</div>
            <div class="payments-list">
                ${
                    payments.length
                        ? payCards
                        : `<div class="empty">هنوز پرداختی ثبت نشده است</div>`
                }
            </div>
        </div>`;
    }

    /* ---------- اطلاعات واریز ---------- */
    let payInfoHtml = "";
    const needsPayment = !hasPayments || remaining > 0;
    if (needsPayment && (COMPANY.cardNumber || COMPANY.sheba)) {
        payInfoHtml = `
        <div class="card">
            <div class="bar">اطلاعات واریز</div>
            <div class="card-body">
                ${
                    COMPANY.cardNumber
                        ? field(
                              "شماره کارت",
                              ltr(formatCard(COMPANY.cardNumber)),
                              "bold",
                          )
                        : ""
                }
                ${
                    COMPANY.cardOwner
                        ? field("به نام", escapeHtml(COMPANY.cardOwner))
                        : ""
                }
                ${
                    COMPANY.sheba
                        ? field(
                              "شماره شبا",
                              ltr(toFaDigits(escapeHtml(COMPANY.sheba))),
                          )
                        : ""
                }
            </div>
        </div>`;
    }

    /* ---------- خلاصه حساب ---------- */
    const tRows = [];
    if (discountTotal > 0) {
        tRows.push(
            `<div class="t-row"><span>جمع اقلام</span><span>${fmtMoney(
                subtotal,
            )}</span></div>`,
        );
        tRows.push(
            `<div class="t-row"><span>جمع تخفیف</span><span>${fmtMoney(
                discountTotal,
            )}</span></div>`,
        );
    }
    tRows.push(
        `<div class="t-row grand"><span>مبلغ فاکتور (ریال)</span><span>${fmtMoney(
            total,
        )}</span></div>`,
    );
    if (hasPayments) {
        tRows.push(
            `<div class="t-row"><span>پرداخت شده (ریال)</span><span>${fmtMoney(
                paid,
            )}</span></div>`,
        );
        tRows.push(
            `<div class="t-row due"><span>${
                remaining < 0 ? "بستانکاری" : "مانده فاکتور (ریال)"
            }</span><span>${fmtMoney(Math.abs(remaining))}</span></div>`,
        );
    }
    if (options.customerBalance != null) {
        const b = Number(options.customerBalance);
        const side = b > 0 ? "بدهکار" : b < 0 ? "بستانکار" : "";
        tRows.push(
            `<div class="t-row muted"><span>مانده کل حساب مشتری</span><span>${fmtMoney(
                Math.abs(b),
            )} ${side}</span></div>`,
        );
    }
    const statusHtml = hasPayments
        ? `<div class="status ${statusKey}">${statusText}</div>`
        : "";

    /* ---------- توضیحات ---------- */
    const notesHtml = `
        <div class="card grow">
            <div class="bar">توضیحات</div>
            <div class="notes-body">${escapeHtml(invoice.notes ?? "")}</div>
        </div>`;

    return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<title>فاکتور</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css">
<style>
  :root {
    --ink: #1c1c1c;
    --muted: #5e5e5e;
    --line: #6e6e6e;
    --hair: #cfcfcf;
    --bar: #d9d9d9;
    --head: #ececec;
  }

  @page { size: A4; margin: 12mm; }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  html, body {
    margin: 0;
    padding: 0;
    background: #fff;
    color: var(--ink);
    font-family: "Vazirmatn", Tahoma, sans-serif;
    font-size: 12px;
    line-height: 1.7;
  }

  .watermark {
    position: fixed;
    top: 50%;
    left: 50%;
    width: 130mm;
    max-height: 200mm;
    object-fit: contain;
    transform: translate(-50%, -50%);
    opacity: 0.07;
    z-index: 0;
    pointer-events: none;
  }

  .page {
    position: relative;
    z-index: 1;
    min-height: 266mm;
    display: flex;
    flex-direction: column;
    gap: 5mm;
  }

  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }

  /* ---------- سربرگ ---------- */
  .head { text-align: center; }
  .company {
    margin: 0;
    font-size: 30px;
    font-weight: 900;
    line-height: 1.4;
  }
  .doc-title {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 72%;
    margin: 4px auto 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--muted);
  }
  .doc-title::before,
  .doc-title::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--line);
  }

  /* ---------- نوار اطلاعات ---------- */
  .meta {
    display: flex;
    border: 1px solid var(--line);
    border-radius: 3px;
    overflow: hidden;
  }
  .meta .cell {
    flex: 1;
    padding: 5px 10px;
    text-align: center;
    border-inline-start: 1px solid var(--line);
  }
  .meta .cell:first-child { border-inline-start: 0; }
  .meta .k { display: block; font-size: 10.5px; color: var(--muted); }
  .meta .v { display: block; font-size: 13.5px; font-weight: 800; }

  /* ---------- کارت‌ها ---------- */
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }

  .card {
    border: 1px solid var(--line);
    border-radius: 3px;
    overflow: hidden;
    page-break-inside: avoid;
  }
  .card.grow { flex: 1; display: flex; flex-direction: column; }
  .bar {
    background: var(--bar);
    border-bottom: 1px solid var(--line);
    padding: 4px 10px;
    font-size: 12.5px;
    font-weight: 800;
    text-align: center;
  }
  .card-body { padding: 4px 12px; }

  .row {
    display: flex;
    gap: 6px;
    padding: 4px 0;
    border-bottom: 1px dotted #b5b5b5;
  }
  .row:last-child { border-bottom: 0; }
  .row .k { flex: none; color: var(--muted); }
  .row .v { font-weight: 600; }
  .row .v.bold { font-weight: 800; font-size: 13.5px; }

  /* ---------- جدول اقلام ---------- */
  table.items { width: 100%; border-collapse: collapse; }
  .items thead { display: table-header-group; }
  .items tr { page-break-inside: avoid; }
  .items th {
    background: var(--head);
    padding: 6px 8px;
    font-size: 11.5px;
    font-weight: 700;
    border-bottom: 1px solid var(--line);
    border-inline-start: 1px solid var(--hair);
  }
  .items td {
    padding: 7px 8px;
    height: 30px;
    text-align: center;
    vertical-align: middle;
    border-bottom: 1px solid var(--hair);
    border-inline-start: 1px solid var(--hair);
  }
  .items th:first-child,
  .items td:first-child { border-inline-start: 0; }
  .items tbody tr:last-child td { border-bottom: 0; }
  .items tbody tr:nth-child(even) td { background: rgba(0, 0, 0, 0.035); }
  .items td.desc { text-align: start; }
  .items td.strong { font-weight: 800; }

  .empty { padding: 10px; text-align: center; color: var(--muted); }

  /* ---------- پرداخت‌ها (ستون‌بندی) ---------- */
  .payments-list { padding: 0; }

  .payment-card {
    border-bottom: 1px dotted #b5b5b5;
    padding: 6px 12px;
  }
  .payment-card:last-child { border-bottom: 0; }

  .pay-row-1 {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    text-align: center;
  }
  .pay-row-1 .pay-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
  }
  .pay-row-2 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 5px;
    padding-top: 5px;
    border-top: 1px dashed #d5d5d5;
    text-align: right;
  }

  .pay-label {
    font-size: 10px;
    color: var(--muted);
    font-weight: 500;
  }
  .pay-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink);
  }
  .pay-value.strong {
    font-weight: 800;
    font-size: 13px;
  }

  /* ---------- پایین فاکتور ---------- */
  .bottom {
    display: grid;
    grid-template-columns: 1fr 78mm;
    gap: 5mm;
    align-items: stretch;
    page-break-inside: avoid;
  }
  .stack { display: flex; flex-direction: column; gap: 5mm; }

  .t-row {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 12px;
    border-bottom: 1px dotted #b5b5b5;
  }
  .t-row.grand { font-weight: 800; font-size: 13px; }
  .t-row.due {
    font-weight: 900;
    font-size: 14.5px;
    background: var(--head);
    border-top: 1.5px solid var(--ink);
    border-bottom: 0;
  }
  .t-row.muted { font-size: 11px; color: var(--muted); border-bottom: 0; }

  .status {
    margin: 8px 12px 10px;
    padding: 3px 0;
    text-align: center;
    font-weight: 800;
    border: 1.5px solid var(--ink);
    border-radius: 20px;
  }
  .status.partial { border-style: dashed; }
  .status.paid { background: var(--bar); }

  .notes-body {
    flex: 1;
    min-height: 20mm;
    padding: 6px 12px;
    white-space: pre-wrap;
  }

  /* ---------- امضاها ---------- */
  .signatures {
    margin-top: auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8mm;
    page-break-inside: avoid;
  }
  .sig-space { height: 26mm; }
</style>
</head>
<body>
  <img class="watermark" src="${logoUrl}" alt="" />

  <div class="page">

    <!-- سربرگ -->
    <div class="head">
      <h1 class="company">${escapeHtml(COMPANY.name)}</h1>
      <div class="doc-title">فاکتور</div>
    </div>

    <!-- شماره، تاریخ، ساعت -->
    <div class="meta">${metaHtml}</div>

    <!-- مشخصات فروشنده و خریدار -->
    <div class="cols">
      <div class="card">
        <div class="bar">مشخصات شرکت</div>
        <div class="card-body">
          ${field("نام شرکت", escapeHtml(COMPANY.name), "bold")}
          ${field("تلفن", ltr(toFaDigits(COMPANY.phone)))}
          ${field("آدرس", escapeHtml(COMPANY.address))}
        </div>
      </div>

      <div class="card">
        <div class="bar">مشخصات مشتری</div>
        <div class="card-body">
          ${field("نام و نام خانوادگی", escapeHtml(customerName), "bold")}
          ${field("تلفن", customerPhone)}
          ${field("آدرس", customerAddress)}
        </div>
      </div>
    </div>

    <!-- اقلام -->
    <div class="card">
      <div class="bar">شرح کالا یا خدمات</div>
      <table class="items">
        <thead>
          <tr>
            <th>شرح</th>
            <th style="width:16mm">تعداد</th>
            <th style="width:30mm">مبلغ واحد (ریال)</th>
            <th style="width:28mm">تخفیف (ریال)</th>
            <th style="width:32mm">مبلغ کل (ریال)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>

    <!-- پرداخت‌ها، توضیحات و خلاصه حساب -->
    <div class="bottom">
      <div class="stack">
        ${paymentsHtml}
        ${payInfoHtml}
        ${notesHtml}
      </div>

      <div class="card">
        <div class="bar">خلاصه حساب</div>
        ${tRows.join("")}
        ${statusHtml}
      </div>
    </div>

    <!-- امضاها -->
    <div class="signatures">
      <div class="card">
        <div class="bar">مهر و امضا شرکت / مدیرعامل</div>
        <div class="sig-space"></div>
      </div>
      <div class="card">
        <div class="bar">امضا مشتری</div>
        <div class="sig-space"></div>
      </div>
    </div>

  </div>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/*  چاپ                                                                */
/* ------------------------------------------------------------------ */
function waitUntilReady(doc, timeoutMs = 4000) {
    const link = doc.querySelector('link[rel="stylesheet"]');
    const cssLoaded = new Promise((resolve) => {
        if (!link || link.sheet) return resolve();
        link.onload = link.onerror = () => resolve();
    });

    const images = Array.from(doc.images).map((img) =>
        img.complete
            ? null
            : new Promise((r) => {
                  img.onload = img.onerror = r;
              }),
    );

    const work = (async () => {
        await cssLoaded;
        await Promise.all([
            ...images,
            doc.fonts?.load("400 12px Vazirmatn"),
            doc.fonts?.load("700 12px Vazirmatn"),
            doc.fonts?.load("900 12px Vazirmatn"),
        ]);
        await doc.fonts?.ready;
    })().catch(() => {});

    return Promise.race([work, new Promise((r) => setTimeout(r, timeoutMs))]);
}

export async function printInvoice(invoice, customer, options = {}) {
    const logoUrl = new URL(logo?.src ?? logo, window.location.origin).href;
    const html = buildHtml(invoice, customer, options, logoUrl);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const win = iframe.contentWindow;
    const doc = win.document;
    doc.open();
    doc.write(html);
    doc.close();

    let cleaned = false;
    const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        iframe.remove();
    };
    win.onafterprint = cleanup;

    try {
        await waitUntilReady(doc);
        win.focus();
        win.print();
        setTimeout(cleanup, 60000);
    } catch (err) {
        cleanup();
        throw err;
    }
}
