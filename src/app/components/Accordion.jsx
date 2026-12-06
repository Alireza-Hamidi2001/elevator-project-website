"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function Accordion({
    summary,
    children,
    defaultOpen = false,
    className = "",
}) {
    const [open, setOpen] = useState(defaultOpen);
    const contentRef = useRef(null);
    const [height, setHeight] = useState(defaultOpen ? "auto" : 0);

    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        if (open) {
            const target = el.scrollHeight;
            setHeight(target);
            const t = setTimeout(() => setHeight("auto"), 300);
            return () => clearTimeout(t);
        } else {
            if (height === "auto") {
                setHeight(el.scrollHeight);
                void el.offsetHeight;
                requestAnimationFrame(() => setHeight(0));
            } else {
                setHeight(0);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <div
            dir="rtl"
            className={`overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800 ${className}`}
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

            <div
                ref={contentRef}
                style={{
                    maxHeight:
                        typeof height === "number" ? `${height}px` : height,
                }}
                className="overflow-hidden transition-[max-height] duration-300 ease-in-out motion-reduce:transition-none"
            >
                <div className="border-t border-cream-300 dark:border-night-700">
                    {children}
                </div>
            </div>
        </div>
    );
}
