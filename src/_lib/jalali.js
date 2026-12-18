// _lib/jalali.js
// توابع تاریخ شمسی و ساعت تهران — بدون وابستگی (فقط Intl).
// عمداً "server-only" نیست تا هر جایی قابل استفاده باشد.

const TZ = "Asia/Tehran";

export const JALALI_MONTHS = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
];

const isoDayFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});
const ymdFmt = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
});
const hourFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    hourCycle: "h23",
});
const longFmt = (timeZone) =>
    new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        timeZone,
        year: "numeric",
        month: "long",
        day: "numeric",
    });
const longTehran = longFmt(TZ);
const longUtc = longFmt("UTC");
const todayFmt = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    timeZone: TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
});

/** تاریخ امروز به وقت تهران: "2026-12-18" */
export const todayISO = () => isoDayFmt.format(new Date());

/** اختلاف روز بین دو تاریخ ISO (to - from) */
export function daysBetween(fromISO, toISO) {
    const a = Date.parse(String(fromISO).slice(0, 10));
    const b = Date.parse(String(toISO).slice(0, 10));
    return Math.round((b - a) / 86_400_000);
}

/** سال/ماه/روز شمسی یک تاریخ ISO (YYYY-MM-DD) */
export function jalaliYMD(iso) {
    const parts = ymdFmt.formatToParts(
        new Date(`${String(iso).slice(0, 10)}T00:00:00Z`),
    );
    const get = (type) => Number(parts.find((p) => p.type === type)?.value);
    return { y: get("year"), m: get("month"), d: get("day") };
}

export const currentJalaliYear = () => jalaliYMD(todayISO()).y;

// اولین روز میلادیِ یک سال شمسی (۱ فروردین) — بدون جدول و بدون حدس
function nowruz(year) {
    const gy = year + 621;
    for (let day = 18; day <= 24; day++) {
        const iso = `${gy}-03-${String(day).padStart(2, "0")}`;
        const { y, m, d } = jalaliYMD(iso);
        if (y === year && m === 1 && d === 1) return iso;
    }
    return `${gy}-03-21`;
}

/** بازه‌ی دقیق یک سال شمسی؛ from شامل، to غیرشامل (هر دو تاریخ میلادی ISO) */
export function jalaliYearRange(year) {
    return { from: nowruz(year), to: nowruz(year + 1) };
}

/** تاریخ بلند شمسی؛ هم برای date ("2026-03-21") هم timestamp */
export function formatDate(value) {
    if (!value) return "—";
    const dateOnly = typeof value === "string" && value.length === 10;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return (dateOnly ? longUtc : longTehran).format(date);
}

/** مثلاً «جمعه ۲۷ آذر ۱۴۰۵» */
export const formatToday = () => todayFmt.format(new Date());

export function greeting() {
    const h = Number(hourFmt.format(new Date()));
    if (h < 5) return "شب بخیر";
    if (h < 12) return "صبح بخیر";
    if (h < 17) return "روز بخیر";
    if (h < 20) return "عصر بخیر";
    return "شب بخیر";
}
