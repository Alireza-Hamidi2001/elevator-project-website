// app/components/ListSearch.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { FaSearch, FaTimes } from "react-icons/fa";

/**
 * فیلد سرچ بالای لیست‌ها (قرارداد، پیش‌فاکتور، وصولی)
 * - با تایپ، URL آپدیت می‌شه: ?q=...
 * - debounce 400ms
 * - Reset page به 1
 * - دکمه‌ی X برای پاک کردن
 *
 * props:
 *   - placeholder: متن placeholder
 *   - paramName: نام پارامتر URL (پیش‌فرض: "q")
 */
export default function ListSearch({
    placeholder = "جستجو...",
    paramName = "q",
}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const initial = searchParams.get(paramName) || "";
    const [value, setValue] = useState(initial);
    const [focused, setFocused] = useState(false);
    const debounceRef = useRef(null);
    const isFirstRender = useRef(true);

    // اگر URL عوض شد (مثلاً از دکمه‌ی بک مرورگر)، مقدار input رو آپدیت کن
    useEffect(() => {
        const q = searchParams.get(paramName) || "";
        if (q !== value) setValue(q);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // debounce → آپدیت URL
    useEffect(() => {
        // اولین رندر رو skip کن (تا URL رو دست نزنه)
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            const trimmed = value.trim();

            if (trimmed) {
                params.set(paramName, trimmed);
            } else {
                params.delete(paramName);
            }
            // صفحه رو ریست کن
            params.delete("page");

            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname);
        }, 400);

        return () => clearTimeout(debounceRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    function clear() {
        setValue("");
        clearTimeout(debounceRef.current);
        const params = new URLSearchParams(searchParams.toString());
        params.delete(paramName);
        params.delete("page");
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname);
    }

    return (
        <div
            className={`relative w-full max-w-md transition-all duration-200 ${
                focused ? "scale-[1.01]" : ""
            }`}
        >
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-night-700/40 dark:text-cream-50/40">
                <FaSearch className="h-3.5 w-3.5" />
            </span>
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={placeholder}
                className="w-full h-10 rounded-md border border-night-700/10 dark:border-cream-50/10 bg-cream-50 dark:bg-night-700/30 pr-9 pl-9 text-sm outline-none focus:ring-1 focus:ring-amber-500/40 dark:focus:ring-white/30 transition-all"
                dir="rtl"
            />
            {value && (
                <button
                    type="button"
                    onClick={clear}
                    aria-label="پاک کردن"
                    className="absolute left-2 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-night-700/50 hover:bg-night-700/10 hover:text-rose-600 dark:text-cream-50/50 dark:hover:bg-cream-50/10"
                >
                    <FaTimes className="h-3 w-3" />
                </button>
            )}
        </div>
    );
}
