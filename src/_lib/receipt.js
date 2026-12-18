// _lib/receipt.js
// ثابت‌ها و توابع کمکی مشترک بین صفحه‌ی وصولی‌ها، فرم ثبت و بخش وصولی‌های قرارداد.
// (بدون "server-only" تا در کامپوننت‌های کلاینت هم قابل استفاده باشد)

export const RECEIPT_METHODS = ["cash", "card", "cheque", "transfer"];

export const METHOD_LABELS = {
    cash: "نقدی",
    card: "کارت",
    cheque: "چک",
    transfer: "واریز / انتقال",
};

// قراردادهایی که می‌شود برایشان وصولی ثبت کرد
export const RECEIPT_ALLOWED_CONTRACT_STATUSES = ["active", "finished"];

// نقش‌هایی که اجازه‌ی ثبت وصولی دارند (RLS و تابع create_receipt هم همین را اعمال می‌کنند)
export const RECEIPT_MANAGER_ROLES = ["admin", "CommercialSpecialist"];

const dayFormatter = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tehran",
});

const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
});

export function formatDay(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : dayFormatter.format(date);
}

export function formatTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : timeFormatter.format(date);
}

export function formatRial(value) {
    if (value === null || value === undefined) return "—";
    return `${Number(value).toLocaleString("fa-IR")} ریال`;
}

export function formatContractNumber(value) {
    return value
        ? `قرارداد شماره ${Number(value).toLocaleString("fa-IR")}`
        : "قرارداد بدون شماره";
}

export function fullName(profile) {
    if (!profile) return "";
    return `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim();
}

/**
 * وضعیت حساب بر اساس مانده (خروجی contract_debt در دیتابیس)
 *   مانده > 0  → بدهکار
 *   مانده = 0  → تسویه‌شده
 *   مانده < 0  → بستانکار (بیش از مبلغ قرارداد دریافت شده)
 *   null       → نامشخص (مثلاً قرارداد ابطال‌شده)
 */
export function getBalanceState(balance) {
    if (balance === null || balance === undefined) return null;
    const n = Number(balance);
    if (Number.isNaN(n)) return null;

    if (n > 0) {
        return {
            key: "debtor",
            label: "بدهکار",
            classes:
                "border-rose-600/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300",
            text: "text-rose-700 dark:text-rose-300",
        };
    }
    if (n === 0) {
        return {
            key: "settled",
            label: "تسویه‌شده",
            classes:
                "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300",
            text: "text-emerald-700 dark:text-emerald-300",
        };
    }
    return {
        key: "creditor",
        label: "بستانکار",
        classes:
            "border-sky-600/40 bg-sky-500/10 text-sky-700 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-300",
        text: "text-sky-700 dark:text-sky-300",
    };
}
