// lib/printContract.js
const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFa = (s) => String(s ?? "").replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
const esc = (s) =>
    String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

export function printContract(contract, customer, equipment = []) {
    const logoUrl = `${window.location.origin}/Abadis-raw-black.png`;
    const qrUrl = `${window.location.origin}/abadis_qr_PNG.png`;
    const today = toFa(new Intl.DateTimeFormat("fa-IR").format(new Date()));
    const equipRows = equipment
        .map(
            (e) => `
    <tr>
      <td>${esc(e.device_type)}</td>
      <td>${toFa(e.quantity)}</td>
      <td>${
          e.usage_type === "residential"
              ? "مسکونی"
              : e.usage_type === "commercial"
              ? "تجاری"
              : "—"
      }</td>
      <td>${toFa(e.capacity_persons ?? "—")}</td>
      <td>${toFa(e.capacity_kg ?? "—")}</td>
      <td>${toFa(e.stops_count ?? "—")}</td>
      <td>${
          e.door_type === "automatic"
              ? "اتوماتیک"
              : e.door_type === "semi_automatic"
              ? "نیمه‌اتوماتیک"
              : "—"
      }</td>
    </tr>`,
        )
        .join("");

    const html = `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"/>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { font-family: Tahoma, sans-serif; font-size: 12px; line-height: 1.8; color:#111; }
    .page { position: relative; }
    .watermark { position: fixed; top: 50%; left: 50%; width: 120mm; opacity: 0.06; transform: translate(-50%,-50%); z-index: 0; }
    .content { position: relative; z-index: 1; }
    .qr { position: absolute; top: 0; left: 0; width: 28mm; z-index: 2; }
    .head { text-align: center; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 10px; }
    .head h1 { font-size: 22px; margin: 0 0 6px; }
    .head .date { font-size: 12px; }
    h2 { font-size: 14px; margin: 14px 0 6px; }
    table { width: 100%; border-collapse: collapse; margin: 6px 0; }
    th, td { border: 1px solid #000; padding: 5px; text-align: center; }
    th { background: #eee; }
    .signs { display: flex; justify-content: space-between; margin-top: 40px; }
    .sign-box { width: 45%; border: 1px solid #000; min-height: 70px; padding: 8px; text-align: center; }
  </style></head><body>
    <img class="watermark" src="${logoUrl}" />
    <div class="content">
      <img class="qr" src="${qrUrl}" />
      <div class="head">
        <h1>قرارداد سرویس، تعمیر و نگهداری آسانسور</h1>
        <div class="date">تاریخ: ${today}</div>
      </div>

      <h2>ماده ۱) طرفین قرارداد</h2>
      <p>کارفرما: ${esc(customer?.first_name)} ${esc(customer?.last_name)}</p>
      <p>کد ملی / شناسه ملی: ${esc(customer?.national_id)}</p>
      <p>نشانی کامل: ${esc(customer?.address)}</p>
      <p>تلفن تماس: ${toFa(customer?.phone)}</p>
      <p>پیمانکار: شرکت درخشان آبادیس آسانبر، شماره ثبت: ۶۹۸۱۶ و شناسه ملی: ۱۴۰۰۸۶۸۴۵۲۰ با مدیریت جناب آقای بهزاد حمیدی</p>
      <p>نشانی دفتر مرکزی: مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰</p>
      <p>تلفن اعلام خرابی: ${toFa(
          "09151242154",
      )} — تلفن پشتیبانی اضطراری: ${toFa("09043241950")}</p>

      <h2>ماده ۳) مدت قرارداد</h2>
      <p>مدت این قرارداد از تاریخ ${toFa(contract.start_date)} لغایت ${toFa(
        contract.end_date,
    )} به مدت ${toFa(contract.duration_months ?? "—")} ماه شمسی می‌باشد.</p>

      <h2>ماده ۴) مشخصات فنی تجهیزات</h2>
      <table><thead><tr>
        <th>نوع دستگاه</th><th>تعداد</th><th>کاربری</th><th>ظرفیت (نفر)</th><th>ظرفیت (کیلوگرم)</th><th>تعداد توقف</th><th>نوع درب</th>
      </tr></thead><tbody>${equipRows}</tbody></table>

      <h2>ماده ۵) سطح خدمات انتخابی</h2>
      <p>سطح خدمات: ${
          contract.service_level === "standard"
              ? "استاندارد"
              : contract.service_level === "advanced"
              ? "پیشرفته"
              : contract.service_level === "gold"
              ? "طلایی"
              : esc(contract.other_service_level || "سایر")
      }</p>

      <h2>ماده ۷) مبلغ قرارداد</h2>
      <table><thead><tr>
        <th>گروه</th><th>قیمت واحد (ریال)</th><th>سطح خدمات</th><th>تخفیف (%)</th><th>قیمت کل ماهیانه (ریال)</th>
      </tr></thead><tbody><tr>
        <td>—</td><td>${toFa(contract.unit_price)}</td><td>${esc(
        contract.service_level,
    )}</td><td>${toFa(contract.discount_percent)}</td><td>${toFa(
        contract.monthly_total,
    )}</td>
      </tr></tbody></table>
      <p>مبلغ کل قرارداد: ${toFa(contract.total_amount)} ریال</p>

      <h2>ماده ۱۰) اطلاعات حساب رسمی پیمانکار</h2>
      <p>نام بانک: بانک پاسارگاد — شماره حساب: ۱۰۰۷۱۱۰۱۴۶۲۲۰۸۵۱ — شماره کارت: ۵۰۲۲۲۹۸۸۰۰۵۵۰۱۶۵ — شبا: IR۶۴۰۵۷۰۱۰۰۷۱۱۰۱۴۶۲۲۰۸۵۰۰۱</p>

      <div class="signs">
        <div class="sign-box">مهر و امضا شرکت / مدیرعامل</div>
        <div class="sign-box">امضا کارفرما</div>
      </div>
    </div>
  </body></html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText =
        "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => iframe.remove(), 60000);
    };
}
