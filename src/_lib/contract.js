// lib/contract.js
const DAY_MS = 24 * 60 * 60 * 1000;

// تعداد روزهای هشدار (رو به پایان)
export const CONTRACT_WARNING_DAYS = 15;

export function getContractState(startValue, endValue) {
    if (!startValue || !endValue) return null;

    const start = new Date(startValue).getTime();
    const end = new Date(endValue).getTime();
    const now = Date.now();

    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;

    // قرارداد هنوز شروع نشده
    if (now < start) {
        const days = Math.ceil((start - now) / DAY_MS);
        return {
            tone: "started",
            label: "شروع نشده",
            note: `${days.toLocaleString("fa-IR")} روز تا شروع`,
            remainingDays: days,
        };
    }

    // قرارداد منقضی شده
    if (now > end) {
        const days = Math.floor((now - end) / DAY_MS);
        return {
            tone: "expired",
            label: "منقضی شده",
            note:
                days === 0
                    ? "امروز تمام شد"
                    : `${days.toLocaleString("fa-IR")} روز پیش`,
            remainingDays: -days,
        };
    }

    // قرارداد فعال (رو به پایان یا عادی)
    const daysLeft = Math.ceil((end - now) / DAY_MS);
    const isWarning = daysLeft <= CONTRACT_WARNING_DAYS;

    return {
        tone: isWarning ? "warning" : "ok",
        label: isWarning ? "رو به پایان" : "عادی",
        note: `${daysLeft.toLocaleString("fa-IR")} روز مانده`,
        remainingDays: daysLeft,
    };
}

export const CONTRACT_TONE_CLASSES = {
    started: "text-night-700/70 dark:text-cream-50/70",
    expired: "text-red-600 dark:text-red-400",
    warning: "text-yellow-600 dark:text-yellow-400 font-bold",
    ok: "text-emerald-600 dark:text-emerald-400",
};
