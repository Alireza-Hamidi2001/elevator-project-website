// lib/printContract.js
// چاپ رسمی قرارداد سرویس و نگهداری آسانسور — مطابق فرم شرکت

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFa = (s) => String(s ?? "").replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
const esc = (s) =>
    String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const SERVICE_LABEL = {
    standard: "استاندارد",
    advanced: "پیشرفته",
    gold: "طلایی",
    other: "سایر",
};

const USAGE_LABEL = {
    residential: "مسکونی",
    commercial: "تجاری",
};

const DOOR_LABEL = {
    automatic: "اتوماتیک",
    semi_automatic: "نیمه‌اتوماتیک",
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
                timeZone: "UTC",
            }).format(new Date(d)),
        );
    } catch {
        return "—";
    }
}

export function printContract(contract, customer, equipment = []) {
    const logoUrl = `${window.location.origin}/Abadis-raw-black.png`;
    const qrUrl = `${window.location.origin}/abadis_qr_PNG.png`;
    const today = toFa(
        new Intl.DateTimeFormat("fa-IR", {
            calendar: "persian",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date()),
    );

    const contractNumber = contract.contract_number
        ? toFa(contract.contract_number)
        : "—";
    const serviceLabel =
        contract.service_level === "other"
            ? esc(contract.other_service_level || "سایر")
            : SERVICE_LABEL[contract.service_level] || "—";

    const customerName =
        `${customer?.first_name ?? ""} ${customer?.last_name ?? ""}`.trim() ||
        "—";

    const equipmentRows = equipment
        .map(
            (e) => `
        <tr>
            <td>${esc(e.device_type || "—")}</td>
            <td>${toFa(e.quantity ?? "—")}</td>
            <td>${USAGE_LABEL[e.usage_type] || "—"}</td>
            <td>${toFa(e.capacity_persons ?? "—")}</td>
            <td>${toFa(e.capacity_kg ?? "—")}</td>
            <td>${toFa(e.stops_count ?? "—")}</td>
            <td>${DOOR_LABEL[e.door_type] || "—"}</td>
        </tr>`,
        )
        .join("");

    const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<title>قرارداد شماره ${contractNumber}</title>
<style>
    @page {
        size: A4;
        margin: 12mm 18mm 12mm 12mm;
        @bottom-center {
            content: "صفحه " counter(page) " از " counter(pages);
            font-family: Tahoma, "Segoe UI", sans-serif;
            font-size: 8px;
            color: #1e3a8a;
        }
    }
    * { box-sizing: border-box; }
    html, body {
        margin: 0;
        padding: 0;
    }
    body {
        font-family: Tahoma, "Segoe UI", sans-serif;
        font-size: 9.5px;
        line-height: 1.6;
        color: #111;
        position: relative;
        padding-right: 3mm;
        padding-top: 72px;
        padding-bottom: 40px;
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

    .content { position: relative; z-index: 1; }

    /* ── هدر ثابت — کوتاه‌تر ── */
    .page-header {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 2;
        background: #fff;
        border-bottom: 2px solid #1d4ed8;
        padding: 2px 0 4px;
        margin-bottom: 8px;
        text-align: center;
    }
    .page-header .logo {
        position: absolute;
        top: 0;
        left: 0;
        width: 55px;
        height: 55px;
        object-fit: contain;
    }
    .page-header .qr {
        position: absolute;
        top: 0;
        right: 0;
        width: 55px;
        height: 55px;
        object-fit: contain;
    }
    .page-header h1 {
        font-size: 12px;
        font-weight: bold;
        margin: 0 0 0;
        letter-spacing: 0.5px;
        color: #1e3a8a;
    }
    .page-header .company {
        font-size: 13px;
        font-weight: bold;
        margin-bottom: 0;
        color: #1e3a8a;
    }
    .page-header .company-en {
        font-size: 8px;
        font-weight: normal;
        letter-spacing: 0.5px;
        color: #1d4ed8;
        direction: ltr;
        font-family: "Segoe UI", Arial, sans-serif;
        margin-bottom: 1px;
    }
    .page-header .meta {
        display: flex;
        justify-content: space-between;
        font-size: 8px;
        color: #444;
        margin-top: 1px;
        gap: 10px;
    }
    .page-header .meta .right { text-align: right; }
    .page-header .meta .left { text-align: left; }

    /* ── فوتر ثابت ── */
    .page-footer {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 2;
        background: #fff;
        border-top: 1px solid #1d4ed8;
        padding: 3px 0;
        font-size: 8px;
        text-align: center;
        color: #444;
        line-height: 1.6;
    }
    .page-footer .row { margin: 1px 0; }
    .page-footer .label {
        font-weight: bold;
        color: #1e3a8a;
    }
    .page-footer .en {
        direction: ltr;
        font-family: "Segoe UI", Arial, sans-serif;
        unicode-bidi: embed;
    }

    h2 {
        font-size: 10.5px;
        margin: 8px 0 3px;
        padding: 2px 5px;
        background: rgba(29, 78, 216, 0.10);
        border-right: 3px solid #1d4ed8;
        color: #1e3a8a;
        margin-top: 12px;
    }

    p { margin: 2px 0; }

    table {
        width: 100%;
        border-collapse: collapse;
        margin: 3px 0;
        font-size: 9px;
    }
    th, td {
        border: 1px solid #1d4ed8;
        padding: 3px 4px;
        text-align: center;
        background: transparent;
    }
    th {
        background: rgba(29, 78, 216, 0.10);
        font-weight: bold;
        color: #1e3a8a;
    }

    .field {
        display: inline-block;
        min-width: 200px;
        border-bottom: 1px dotted #555;
        margin: 0 4px;
    }

    /* ── باکس امضاها: پیمانکار راست، کارفرما چپ، مثل پیش‌فاکتور ── */
    .signs {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
        width: 100%;
        margin: 30px auto 0;
        padding: 30px 40px 0;
        page-break-inside: avoid;
    }
    .sign-box {
        flex: 1 1 0;
        min-width: 0;
        border: 1.5px solid #1d4ed8;
        min-height: 85px;
        padding: 8px;
        font-size: 9.5px;
        box-sizing: border-box;
    }
    .sign-box-1 { text-align: right; }
    .sign-box-2 { text-align: left; }

    /* ── باکس اطلاعات بانکی مثل پیش‌فاکتور ── */
    .parties {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        margin: 8px 0;
    }
    .party {
        flex: 1;
        border: 1.5px solid #1d4ed8;
        padding: 5px 7px;
        border-radius: 4px;
        background: rgba(255,255,255,0.55);
    }
    .party h3 {
        font-size: 9.5px;
        margin: 0 0 2px;
        padding-bottom: 2px;
        border-bottom: 1px solid #bfdbfe;
        color: #1e3a8a;
    }
    .party .bank-row {
        margin: 2px 0;
        font-size: 8.5px;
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

    @media print {
        * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .signs { page-break-inside: avoid; }
    }
</style>
</head>
<body>
    <img class="watermark" src="${logoUrl}" alt="" />

    <!-- هدر ثابت -->
    <div class="page-header">
        <img class="logo" src="${logoUrl}" alt="لوگو" />
        <img class="qr" src="${qrUrl}" alt="QR" />
        <h1>قرارداد سرویس، تعمیر و نگهداری آسانسور</h1>
        <div class="company">شرکت درخشان آبادیس آسانبر</div>
        <div class="company-en">Elevator , Escalator , Parking Systems , Smart Building</div>
        <div class="meta">
            <span class="right"><strong>قرارداد شماره:</strong> ${contractNumber}</span>
            <span class="left"><strong>تاریخ چاپ:</strong> ${today}</span>
        </div>
    </div>

    <!-- فوتر ثابت -->
    <div class="page-footer">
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
            &nbsp;|&nbsp;
            <span class="label">قرارداد شماره:</span> ${contractNumber}
        </div>
    </div>

    <div class="content">
        <!-- ماده ۱ -->
        <h2>ماده ۱) طرفین قرارداد</h2>
        <p>
            <strong>کارفرما:</strong> ${esc(customerName)}
            &nbsp;|&nbsp;
            <strong>کد ملی / شناسه ملی:</strong> ${toFa(
                customer?.national_id || "—",
            )}
            &nbsp;|&nbsp;
            <strong>تلفن تماس:</strong> ${toFa(customer?.phone || "—")}
        </p>
        <p><strong>نشانی کامل:</strong> ${esc(contract.address || "—")}</p>
        <p><strong>پیمانکار:</strong> شرکت درخشان آبادیس آسانبر، شماره ثبت: ۶۹۸۱۶ و شناسه ملی: ۱۴۰۰۸۶۸۴۵۲۰ با مدیریت جناب آقای بهزاد حمیدی</p>
        <p><strong>نشانی دفتر مرکزی:</strong> مشهد، خیابان صاحب‌الزمان ۱۵، مجتمع سرمد، واحد ۱۰۰</p>
        <p><strong>تلفن اعلام خرابی:</strong> ${toFa(
            "09151242154",
        )} — <strong>تلفن امور اداری:</strong> ${toFa(
        "09339095534",
    )} — <strong>پشتیبانی اضطراری:</strong> ${toFa("09043241950")}</p>

        <!-- ماده ۲ -->
        <h2>ماده ۲) موضوع قرارداد</h2>
        <p>
            موضوع این قرارداد عبارت است از انجام خدمات سرویس دوره‌ای، نگهداری پیشگیرانه، بازرسی فنی و ایمنی، عیب‌یابی، رفع خرابی، تنظیمات تخصصی و در صورت لزوم انجام تعمیرات آسانسور/آسانسورها مطابق مشخصات فنی مندرج در این قرارداد و بر اساس سطح خدمات انتخابی کارفرما.
        </p>
        <p>
            خدمات موضوع قرارداد با هدف تضمین بهره‌برداری ایمن و استاندارد از دستگاه انجام می‌پذیرد و شامل تعمیرات اساسی و تعویض قطعات مستهلک خارج از دامنه سرویس دوره‌ای، صرفاً پس از تأیید کارفرما و با اخذ هزینه جداگانه خواهد بود.
        </p>

        <!-- ماده ۳ -->
        <h2>ماده ۳) مدت قرارداد</h2>
        <p>
            مدت این قرارداد از تاریخ <strong>${fmtDate(
                contract.start_date,
            )}</strong> لغایت <strong>${fmtDate(
        contract.end_date,
    )}</strong> به مدت <strong>${toFa(
        contract.duration_months ?? "—",
    )}</strong> ماه شمسی می‌باشد.
        </p>
        <p>
            تمدید قرارداد منوط به توافق کتبی طرفین بوده و در صورت تمدید، نرخ خدمات بر اساس تعرفه مصوب سال جدید محاسبه خواهد شد.
        </p>

        <!-- ماده ۴ -->
        <h2>ماده ۴) مشخصات فنی تجهیزات</h2>
        ${
            equipment.length === 0
                ? "<p>تجهیزاتی ثبت نشده است.</p>"
                : `<table>
                    <thead>
                        <tr>
                            <th>نوع دستگاه</th>
                            <th>تعداد</th>
                            <th>کاربری</th>
                            <th>ظرفیت (نفر)</th>
                            <th>ظرفیت (کیلوگرم)</th>
                            <th>تعداد توقف</th>
                            <th>نوع درب</th>
                        </tr>
                    </thead>
                    <tbody>${equipmentRows}</tbody>
                </table>`
        }

        <!-- ماده ۵ -->
        <h2>ماده ۵) سطح خدمات انتخابی</h2>
        <p>
            کارفرما پس از بررسی پیشنهاد ارائه‌شده توسط پیمانکار، سطح خدمات مورد نیاز خود را انتخاب نموده است:
            <strong>${serviceLabel}</strong>
        </p>
        <p>
            شرح دقیق دامنه خدمات، حدود پوشش، ساعات پاسخگویی، تعهدات تکمیلی و سایر جزئیات اجرایی، مطابق پیوست شماره یک که به امضای طرفین رسیده و جزء لاینفک این قرارداد است، ملاک عمل خواهد بود.
        </p>

        <!-- ماده ۶ -->
        <h2>ماده ۶) ساعات ارائه خدمات و اعلام خرابی</h2>
        <p>
            ساعات ارائه خدمات، پاسخگویی و اعزام سرویس‌کار بر اساس سطح خدمات انتخابی مندرج در ماده ۵ و شرح پیوست شماره یک تعیین می‌گردد. کلیه درخواست‌های سرویس و اعلام خرابی باید از طریق شماره‌های رسمی ثبت گردد و زمان ثبت تماس، ملاک شروع فرایند رسیدگی خواهد بود.
        </p>
        <p>
            <strong>تبصره:</strong> ارائه خدمات اضطراری شامل خرابی یا بازدید خارج از ساعت تعهد قرارداد با پرداخت هزینه جداگانه و ایاب و ذهاب به مبلغ ${toFa(
                Number(6000000).toLocaleString("en-US"),
            )} ریال برای هر مورد امکان‌پذیر خواهد بود.
        </p>

        <!-- ماده ۷ -->
        <h2>ماده ۷) مبلغ قرارداد</h2>
        <p>
            مبنای تعیین مبلغ خدمات، نرخ‌نامه رسمی و مصوب سال ۱۴۰۵ اتحادیه آسانسور و پله برقی استان خراسان رضوی می‌باشد که به عنوان پیوست شماره دو ضمیمه این قرارداد بوده و جزء لاینفک آن محسوب می‌شود.
        </p>
        <table>
            <thead>
                <tr>
                    <th>قیمت واحد (ریال)</th>
                    <th>سطح خدمات</th>
                    <th>تخفیف (٪)</th>
                    <th>مبلغ ماهیانه (ریال)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${fmtRial(contract.unit_price)}</td>
                    <td>${serviceLabel}</td>
                    <td>${toFa(contract.discount_percent ?? "—")}</td>
                    <td>${fmtRial(contract.monthly_total)}</td>
                </tr>
            </tbody>
        </table>
        <p>
            <strong>مبلغ کل قرارداد برای مدت ${toFa(
                contract.duration_months ?? "—",
            )} ماه برابر است با: ${fmtRial(
        contract.total_amount,
    )} ریال.</strong>
        </p>

        <!-- ماده ۸ -->
        <h2>ماده ۸) مالیات بر ارزش افزوده</h2>
        <p>
            کلیه مبالغ مندرج در این قرارداد بدون احتساب مالیات بر ارزش افزوده می‌باشد. مالیات بر ارزش افزوده مطابق نرخ قانونی اعلام سازمان امور مالیاتی کشور در تاریخ صدور صورت‌حساب به مبلغ قرارداد افزوده خواهد شد.
        </p>
        <p>
            در صورت تغییر نرخ قانون مالیات در طول مدت قرارداد، ملاک محاسبه نرخ مصوب در زمان صدور فاکتور خواهد بود و کارفرما متعهد به پرداخت آن می‌باشد.
        </p>

        <!-- ماده ۹ -->
        <h2>ماده ۹) شرایط پرداخت</h2>
        <p>نحوه پرداخت به یکی از روش‌های زیر خواهد بود:</p>
        <p>☐ پرداخت کامل مبلغ سالانه در ابتدای دوره قرارداد که در این صورت ۱۰٪ تخفیف نسبت به مبلغ سالانه اعمال خواهد شد.</p>
        <p>☐ پرداخت به صورت اقساطی (چهار قسط مساوی) که هر قسط در ابتدای هر فصل پرداخت می‌گردد. در صورت تأخیر بیش از ۳۰ روز در پرداخت هر قسط، پیمانکار مجاز خواهد بود پس از اعلام کتبی، خدمات را تا زمان تسویه کامل مطالبات معوق، تعلیق نماید.</p>
        <p>
            در صورت بدهی و عدم تسویه ظرف مدت یک ماه پس از صدور صورت‌حساب نهایی هر فصل، مسئولیت کلیه تبعات ناشی از توقف سرویس، اعم از خسارات مالی یا جانی احتمالی، از تاریخ تعلیق خدمات بر عهده کارفرما خواهد بود.
        </p>

        <!-- ماده ۱۰ -->
        <h2>ماده ۱۰) اطلاعات حساب رسمی پیمانکار</h2>
        <p>کلیه پرداخت‌ها صرفاً به حساب رسمی پیمانکار به شرح زیر معتبر خواهد بود:</p>
        <div class="parties">
            <div class="party">
                <h3>بانک پاسارگاد</h3>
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
            </div>
            <div class="party">
                <h3>بانک رسالت</h3>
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
        <p style="font-size:8.5px;color:#444">
            پرداخت به حساب اشخاص حقیقی، کارکنان شرکت یا به صورت نقدی خارج از چارچوب فوق فاقد اعتبار بوده و مسئولیتی متوجه پیمانکار نخواهد بود.
        </p>

        <!-- ماده ۱۱ -->
        <h2>ماده ۱۱) تعهدات پیمانکار</h2>
        <p>۱. استفاده از نیروهای متخصص، آموزش‌دیده و دارای پوشش بیمه تأمین اجتماعی.</p>
        <p>۲. انجام سرویس دوره‌ای حداقل ماهی یک‌بار مطابق چک‌لیست استاندارد.</p>
        <p>۳. بازدید کامل قطعات مکانیکی و الکتریکی، تنظیمات فنی، روغن‌کاری و تست ایمنی.</p>
        <p>۴. ثبت گزارش سرویس و اخذ امضاء کارفرما یا نماینده وی.</p>
        <p>۵. اعلام کتبی نیاز به تعویض قطعات پیش از اقدام.</p>
        <p>۶. انجام تعمیرات اساسی از قبیل سیم‌پیچی یا تعویض الکتروموتور، تعمیر یا تعویض گیربکس، تراشکاری محورها، تعویض تابلو فرمان، تعویض سیم‌بکسل و موارد مشابه، پس از ارائه پیش‌فاکتور و تأیید کارفرما.</p>
        <p>۷. تحویل قطعات تعویض‌شده در صورت درخواست کتبی کارفرما پیش از جایگزینی.</p>
        <p>۸. داشتن بیمه مسئولیت مدنی معتبر در طول مدت قرارداد (طرح پیشرفته و طلایی).</p>
        <p>۹. رعایت کلیه استانداردهای ایمنی و مقررات جاری.</p>

        <!-- ماده ۱۲ -->
        <h2>ماده ۱۲) تعهدات کارفرما</h2>
        <p>۱. پرداخت به‌موقع کلیه مبالغ قرارداد و هزینه‌های تعمیرات تأییدشده.</p>
        <p>۲. جلوگیری از دخالت افراد غیرمجاز در تجهیزات آسانسور.</p>
        <p>۳. خاموش نمودن دستگاه در صورت بروز خرابی و اعلام فوری آن.</p>
        <p>۴. فراهم نمودن دسترسی ایمن به موتورخانه و تجهیزات.</p>
        <p>۵. امضاء چک‌لیست سرویس پس از هر بازدید.</p>
        <p>۶. اعلام موافقت و پرداخت هزینه تعویض قطعات حداکثر ظرف یک هفته از تاریخ اعلام کتبی پیمانکار. در غیر این صورت مسئولیت تبعات ناشی از ادامه بهره‌برداری از قطعه معیوب بر عهده کارفرما خواهد بود.</p>
        <p>۷. پرداخت هزینه‌های مربوط به استاندارد ادواری سالیانه.</p>
        <p>۸. اعلام هرگونه حادثه حداکثر ظرف ۲۴ ساعت به صورت مکتوب جهت پیگیری بیمه.</p>
        <p>۹. مسئولیت خسارات ناشی از اضافه بار، نوسانات شدید برق، حریق، بلایای طبیعی و دخالت اشخاص ثالث.</p>
        <p>۱۰. ارائه بیمه‌نامه (دارندگان آسانسور در قبال استفاده‌کنندگان) معتبر و دارای اعتبار زمانی کافی حداقل به مدت ۶ ماه (طرح استاندارد).</p>

        <!-- ماده ۱۳ -->
        <h2>ماده ۱۳) تأمین قطعات و اقلام مصرفی</h2>
        <p>
            تأمین قطعات یدکی بر عهده پیمانکار می‌باشد، مگر در خصوص برندهای وارداتی خاص که تأمین آن خارج از شبکه رسمی پیمانکار باشد.
        </p>
        <p>
            در صورت تأمین قطعه توسط کارفرما، مسئولیت اصالت، کیفیت، گارانتی و تبعات فنی آن بر عهده کارفرما خواهد بود.
        </p>
        <p>
            تأمین اقلام مصرفی و لوازم نظافت موتورخانه و چاهک حسب سطح خدمات انتخابی مندرج در پیوست شماره یک، می‌تواند بر عهده کارفرما یا پیمانکار باشد. در صورت عدم تصریح در پیوست، تأمین آن بر عهده کارفرما خواهد بود.
        </p>

        <!-- ماده ۱۴ -->
        <h2>ماده ۱۴) انقضاء، تمدید و سلب مسئولیت پس از پایان قرارداد</h2>
        <p>
            در صورت انقضاء مدت قرارداد و عدم تمدید آن، از تاریخ پایان قرارداد، کلیه مسئولیت‌های مربوط به سرویس و نگهداری دستگاه از عهده پیمانکار ساقط خواهد شد.
        </p>
        <p>
            در صورتی که پس از پایان مدت قرارداد، خدمات عملاً ادامه یابد و اعلام کتبی خاتمه از سوی کارفرما صورت نگیرد، همکاری با اعمال نرخ‌نامه مصوب سال جدید ادامه یافته و کارفرما ملزم به پرداخت مبالغ مربوطه خواهد بود.
        </p>

        <!-- ماده ۱۵ -->
        <h2>ماده ۱۵) مسئولیت مدیر ساختمان</h2>
        <p>
            مسئولیت اجرای مفاد قرارداد بر عهده مدیر ساختمان یا امضاءکننده قرارداد می‌باشد. در صورت تغییر مدیریت، معرفی کتبی مدیر جدید به پیمانکار الزامی است.
        </p>

        <!-- ماده ۱۶ -->
        <h2>ماده ۱۶) استاندارد و نامه آزادسازی</h2>
        <p>
            در صورتی که نصب دستگاه توسط پیمانکار فعلی انجام نشده باشد و کارفرما درخواست اخذ گواهی استاندارد داشته باشد، ارائه نامه آزادسازی از شرکت نصب‌کننده یا گواهی تسویه حساب الزامی است. در غیر این صورت مسئولیتی متوجه پیمانکار نخواهد بود.
        </p>

        <!-- ماده ۱۷ -->
        <h2>ماده ۱۷) حل اختلاف</h2>
        <p>
            در صورت بروز اختلاف، موضوع ابتدا از طریق مذاکره مستقیم حل و فصل خواهد شد. در صورت عدم حصول توافق، کمیته داوری سندیکای صنایع آسانسور و پله برقی استان خراسان رضوی به عنوان داور مرضی‌الطرفین تعیین می‌گردد و رأی صادره برای طرفین لازم‌الاجرا خواهد بود.
        </p>

        <!-- ماده الحاقی -->
        <h2>ماده الحاقی) خدمات اخذ و تمدید گواهی استاندارد ادواری آسانسور</h2>
        <p>
            نظر به اینکه موضوع اخذ، تمدید و پیگیری گواهی استاندارد ادواری آسانسور در قرارداد اصلی پیش‌بینی نگردیده است، طرفین توافق می‌نمایند:
        </p>
        <p>۱. کلیه امور مربوط به هماهنگی، ثبت درخواست، پیگیری با شرکت‌های بازرسی، حضور در زمان بازرسی، رفع نواقص اعلامی بازرس و اخذ یا تمدید گواهی استاندارد ادواری، خارج از شمول قرارداد سرویس و نگهداری ماهانه بوده و به صورت جداگانه محاسبه و دریافت خواهد شد.</p>
        <p>۲. هزینه‌های بازرسی و صدور گواهی استاندارد ادواری بر اساس تعرفه‌ای مصوب و اعلامی مراجع ذی‌صلاح، شرکت‌های بازرسی مورد تأیید سازمان ملی استاندارد ایران و با نرخ‌نامه جاری سندیکای صنایع آسانسور و پله برقی ایران محاسبه خواهد شد.</p>
        <p>۳. پیمانکار موظف است قبل از انجام هر مرحله از فرآیند استاندارد ادواری، برآورد هزینه یا پیش‌فاکتور مربوطه را جهت تأیید کتبی کارفرما ارائه نماید.</p>
        <p>۴. کارفرما متعهد است کلیه هزینه‌های بازرسی، آزمون‌ها، صدور گواهی، ایاب و ذهاب، کارشناسی، بازدیدهای مجدد و سایر هزینه‌های مرتبط را بر اساس اسناد و مدارک ارائه‌شده پرداخت نماید.</p>
        <p>۵. در صورت اعلام هرگونه نقص فنی یا الزام به تعویض قطعات توسط بازرس، هزینه تأمین قطعات، تعمیرات و اصلاحات مورد نیاز مطابق مفاد قرارداد اصلی و بر اساس پیش‌فاکتور جداگانه محاسبه و دریافت خواهد شد.</p>
        <p>۶. شروع فرآیند استاندارد ادواری منوط به تأیید کتبی و تسویه پیش‌پرداخت هزینه‌های مربوطه توسط کارفرما خواهد بود.</p>

        <!-- امضاها -->
        <div class="signs">
            <div class="sign-box sign-box-1">
                مهر و امضاء شرکت<br/><br/>
                درخشان آبادیس آسانبر<br/>
                (مدیرعامل)
            </div>
            <div class="sign-box sign-box-2">
                امضاء کارفرما<br/><br/>
                ${esc(customerName)}
            </div>
        </div>
    </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText =
        "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    iframe.onload = () => {
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            setTimeout(() => iframe.remove(), 60000);
        }, 300);
    };
}
