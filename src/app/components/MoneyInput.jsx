// app/components/MoneyInput.jsx
"use client";

import { useEffect, useRef, useState } from "react";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFaDigits = (s) =>
    String(s).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
const toEnDigits = (s) =>
    String(s)
        .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

/**
 * ورودی مبلغ با جداکننده سه‌رقمی (فقط عدد صحیح)
 * value: number | "" (مقدار خام)
 * onChange: (rawNumber: number | "") => void
 *
 * نام فیلد برای formData: از name استفاده می‌کنه (عدد خام)
 * نام نمایشی: از displayName (اختیاری، برای اینکه کاربر عدد رو با کاما ببینه)
 */
export default function MoneyInput({
    name,
    displayName,
    value,
    onChange,
    placeholder = "۰",
    className = "",
    required = false,
    id,
    disabled = false,
}) {
    const [display, setDisplay] = useState("");
    const inputRef = useRef(null);

    // همگام‌سازی مقدار بیرونی با نمایش داخلی
    useEffect(() => {
        if (value === "" || value === null || value === undefined) {
            setDisplay("");
        } else {
            const num = Number(value);
            if (!Number.isNaN(num)) {
                setDisplay(toFaDigits(num.toLocaleString("en-US")));
            }
        }
    }, [value]);

    function handleChange(e) {
        // فقط عدد را نگه می‌داریم
        const raw = toEnDigits(e.target.value).replace(/[^0-9]/g, "");
        if (raw === "") {
            setDisplay("");
            onChange("");
            return;
        }
        const num = Number(raw);
        setDisplay(toFaDigits(num.toLocaleString("en-US")));
        onChange(num);
    }

    return (
        <div className="relative">
            <input
                ref={inputRef}
                id={id}
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={display}
                onChange={handleChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className={`${className} text-left font-mono tracking-wide`}
                style={{ direction: "ltr", textAlign: "right" }}
            />
            {/* مقدار خام برای formData */}
            <input
                type="hidden"
                name={name}
                value={
                    value === "" || value === null || value === undefined
                        ? ""
                        : String(value)
                }
            />
        </div>
    );
}
