// app/dashboard/admin/users/invoiceFormat.js

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFaDigits(input) {
    return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

// مبلغ با جداکننده هزارگان و ارقام فارسی
export function formatMoney(value) {
    return toFaDigits(Number(value ?? 0).toLocaleString("en-US"));
}
