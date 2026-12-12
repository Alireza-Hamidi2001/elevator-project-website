import { CONTRACT_WARNING_DAYS } from "@/_lib/contract";

// گزینه‌های فیلتر وضعیت قرارداد (هم در UserContractFilter و هم سمت سرور استفاده می‌شود)
export const CONTRACT_FILTER_OPTIONS = [
    { value: "all", label: "همه" },
    { value: "warning", label: "رو به پایان" },
    { value: "expired", label: "منقضی‌شده" },
    { value: "ok", label: "عادی" },
];

const ALLOWED = new Set(["warning", "expired", "ok"]);

// مقدار خام URL را اعتبارسنجی می‌کند؛ هر چیز نامعتبر (یا all) → null
export function parseContractFilter(raw) {
    const value = Array.isArray(raw) ? raw[0] : raw;
    return ALLOWED.has(value) ? value : null;
}

// تاریخ امروز (+ تعداد روز) به صورت YYYY-MM-DD؛ همان منطقِ ProfileCard و داشبورد
function isoDate(offsetDays = 0) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
}
export function applyContractFilter(query, filter) {
    const today = isoDate(0);
    const warningLimit = isoDate(CONTRACT_WARNING_DAYS);

    switch (filter) {
        case "expired":
            return query.lt("contract_end_date", today);
        case "warning":
            return query
                .gte("contract_end_date", today)
                .lte("contract_end_date", warningLimit);
        case "ok":
            return query.gt("contract_end_date", warningLimit);
        default:
            return query;
    }
}
