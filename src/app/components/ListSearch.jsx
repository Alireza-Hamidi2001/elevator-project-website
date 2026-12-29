// app/components/ListSearch.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { FaSearch, FaTimes } from "react-icons/fa";

export default function ListSearch({
    placeholder = "جستجو...",
    paramName = "q",
}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const urlValue = searchParams.get(paramName) || "";

    const [value, setValue] = useState(urlValue);
    const inputRef = useRef(null);
    const debounceRef = useRef(null);
    // آخرین عبارتی که خودمان در URL نوشته‌ایم
    const sentRef = useRef(urlValue);

    function applyQuery(query) {
        sentRef.current = query;
        const params = new URLSearchParams(searchParams.toString());
        if (query) params.set(paramName, query);
        else params.delete(paramName);
        params.delete("page");
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname);
    }

    // فقط تغییرهای بیرونی URL (مثل دکمه‌ی بک) input را عوض می‌کنند
    useEffect(() => {
        if (urlValue !== sentRef.current) {
            sentRef.current = urlValue;
            setValue(urlValue);
        }
    }, [urlValue]);

    // debounce → آپدیت URL
    useEffect(() => {
        const query = value.trim();
        if (query === sentRef.current) return;
        debounceRef.current = setTimeout(() => applyQuery(query), 400);
        return () => clearTimeout(debounceRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    function clear() {
        clearTimeout(debounceRef.current);
        setValue("");
        applyQuery("");
        inputRef.current?.focus();
    }

    return (
        <div
            dir="rtl"
            className={`group relative w-full mx-auto sm:mx-0 transition-[max-width] duration-500 ease-out motion-reduce:transition-none ${
                value ? "max-w-md" : "max-w-xs focus-within:max-w-md"
            }`}
        >
            <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="relative h-9 w-full rounded-full border border-night-700/10 bg-white pe-12 ps-14 text-xs text-night-900 shadow-sm outline-none transition-colors duration-300 placeholder:text-night-700/40 hover:border-night-700/30 focus:border-night-700/50 dark:border-white/20 dark:bg-night-800 dark:text-cream-50 dark:placeholder:text-cream-50/40 dark:hover:border-white/30 dark:focus:border-white/40"
            />

            <span className="flex items-center justify-center border border-amber-800/30 dark:border-white/30 w-7 h-7 bg-cream-100 dark:bg-night-700 rounded-full text-xs pointer-events-none absolute start-1.5 top-1/2 -translate-y-1/2 transition-colors duration-300 group-focus-within:bg-amber-800 group-focus-within:text-cream-50">
                <FaSearch className="h-3 w-3 transition-transform duration-500 group-focus-within:rotate-[360deg] motion-reduce:transition-none" />
            </span>

            <button
                type="button"
                onClick={clear}
                aria-label="پاک کردن"
                className={`absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-night-700/5 text-night-700/60 transition-all duration-300 hover:bg-rose-600/10 hover:text-rose-600 motion-reduce:transition-none dark:bg-cream-50/10 dark:text-cream-50/60 ${
                    value
                        ? "visible scale-100 opacity-100"
                        : "invisible rotate-90 scale-50 opacity-0"
                }`}
            >
                <FaTimes className="h-3 w-3" />
            </button>
        </div>
    );
}
