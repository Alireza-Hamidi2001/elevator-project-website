// app/components/Accordion.jsx
"use client";

import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function Accordion({
    summary,
    children,
    defaultOpen = false,
    className = "",
}) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div
            dir="rtl"
            className={`overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:bg-night-700/50 dark:border-night-700  ${className}`}
        >
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="relative grid w-full cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/60 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5"
            >
                {summary}

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 text-night-700/70 dark:border-white/20 dark:bg-night-700 dark:text-cream-50/70">
                    <FaChevronDown
                        className={`text-xs transition-transform duration-300 motion-reduce:transition-none ${
                            open ? "rotate-180" : ""
                        }`}
                    />
                </span>
            </button>

            {/* ارتفاع با خود CSS مدیریت می‌شود، بدون اندازه‌گیری با JS */}
            <div
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
            >
                {/* inert: دکمه‌های داخل آکوردیون بسته فوکوس نمی‌گیرند */}
                <div
                    className="min-h-0 overflow-hidden"
                    inert={!open}
                >
                    <div className="border-t border-cream-300 dark:border-night-700">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
