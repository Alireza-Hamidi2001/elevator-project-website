// app/dashboard/ticket/SubjectCombobox.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import { FaChevronDown, FaCheck } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";

// دیکشنری موضوعات: value برای دیتابیس، label برای نمایش
const SUBJECTS = [
    { value: "technical", label: "فنی و خرابی" },
    { value: "financial", label: "مالی و صورتحساب" },
    { value: "periodic", label: "سرویس دوره ای" },
    { value: "extension", label: "تمدید" },
    { value: "other", label: "سایر" },
];

export default function SubjectCombobox({ name, value, onChange, error }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // پیدا کردن لیبل انتخاب شده برای نمایش
    const selectedOption = SUBJECTS.find((opt) => opt.value === value);

    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div
            ref={dropdownRef}
            className={`relative ${estedad.className}`}
        >
            {/* اینپوت مخفی برای ارسال به سرور (مقدار انگلیسی) */}
            {name && (
                <input
                    type="hidden"
                    name={name}
                    value={value || ""}
                />
            )}

            {/* دکمه‌ای که دراپ‌داون رو باز می‌کنه */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full bg-cream-50 dark:bg-night-700 flex items-center justify-between px-3 py-2 text-sm rounded-md border transition-all duration-300 outline-none 
                    ${
                        error
                            ? "border-red-500 dark:border-red-400 ring-1 ring-red-500/50 focus:ring-2 focus:ring-red-500/50" // 👈 استایل قرمز واضح
                            : "border-night-700/10 dark:border-cream-50/10 ring-1 ring-black/20 focus:ring-1 focus:ring-blue-500/50 hover:border-night-700/30 dark:hover:border-cream-50/30" // حالت عادی
                    }
                    ${isOpen ? "ring-2 ring-blue-500/20" : ""}
                    text-night-700 dark:text-cream-50
                `}
            >
                <span
                    className={
                        selectedOption
                            ? ""
                            : "text-night-700/60 dark:text-cream-50/60"
                    }
                >
                    {selectedOption
                        ? selectedOption.label
                        : "موضوع را انتخاب کنید..."}
                </span>
                <FaChevronDown
                    className={`w-3 h-3 transition-transform duration-300 ${
                        isOpen
                            ? "rotate-180 text-blue-500"
                            : "text-night-700/40 dark:text-cream-50/40"
                    }`}
                />
            </button>

            {/* لیست بازشونده */}
            <div
                className={`absolute z-50 w-full mt-1.5 bg-white dark:bg-night-700 border border-night-700/40 dark:border-cream-50/10 rounded-lg shadow-xl overflow-hidden transition-all duration-200 ease-out origin-top
                    ${
                        isOpen
                            ? "opacity-100 scale-y-100 translate-y-0 visible"
                            : "opacity-0 scale-y-95 -translate-y-2 invisible pointer-events-none"
                    }
                `}
            >
                <ul className="max-h-60 overflow-y-auto py-1">
                    {SUBJECTS.map((subject) => (
                        <li key={subject.value}>
                            <button
                                type="button"
                                onClick={() => {
                                    onChange(subject.value); // مقدار انگلیسی رو می‌فرستیم
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm text-right transition-colors duration-150
                                    ${
                                        value === subject.value
                                            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium"
                                            : "text-night-700 dark:text-cream-50 hover:cursor-pointer hover:bg-cream-200 dark:hover:bg-night-800"
                                    }
                                `}
                            >
                                {subject.label}
                                {value === subject.value && (
                                    <FaCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
