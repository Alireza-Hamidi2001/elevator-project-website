// app/constants/ticketCategories.js

export const TICKET_CATEGORIES = {
    technical: "فنی و خرابی",
    financial: "مالی و صورتحساب",
    periodic: "سرویس دوره ای",
    extension: "تمدید",
    other: "سایر",
};

export const TICKET_CATEGORY_OPTIONS = [
    { value: "technical", label: "فنی و خرابی" },
    { value: "financial", label: "مالی و صورتحساب" },
    { value: "periodic", label: "سرویس دوره ای" },
    { value: "extension", label: "تمدید" },
    { value: "other", label: "سایر" },
];

// تابع کمکی برای دریافت لیبل فارسی با fallback
export function getCategoryLabel(value) {
    return TICKET_CATEGORIES[value] || value || "—";
}
