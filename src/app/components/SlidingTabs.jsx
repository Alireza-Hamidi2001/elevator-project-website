// app/components/SlidingTabs.jsx
"use client";

import { useState } from "react";

export default function SlidingTabs({
    options,
    value,
    onChange,
    label,
    busy = false,
    className = "",
}) {
    const [forward, setForward] = useState(true);
    const count = options.length;
    const index = Math.max(
        0,
        options.findIndex((o) => o.value === value),
    );

    const fast = "220ms cubic-bezier(0.3, 0.7, 0.2, 1)";
    const slow = "380ms cubic-bezier(0.34, 1.3, 0.64, 1) 40ms";

    function select(next, nextIndex) {
        if (next === value) return;
        setForward(nextIndex > index);
        onChange(next);
    }

    return (
        <div
            role="group"
            aria-label={label}
            aria-busy={busy}
            className={`w-full rounded-full border border-amber-800/20 bg-cream-50 p-1 dark:border-night-700 dark:bg-night-800 ${className}`}
        >
            <div
                className="relative grid"
                style={{
                    gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
                }}
            >
                <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 rounded-full shadow-sm ring-1 ring-inset motion-reduce:!transition-none ${options[index].pill}`}
                    style={{
                        insetInlineStart: `${(index * 100) / count}%`,
                        insetInlineEnd: `${
                            ((count - 1 - index) * 100) / count
                        }%`,
                        transition: `inset-inline-start ${
                            forward ? slow : fast
                        }, inset-inline-end ${
                            forward ? fast : slow
                        }, background-color 300ms, box-shadow 300ms`,
                    }}
                />
                {options.map((o, i) => (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={i === index}
                        onClick={() => select(o.value, i)}
                        className={`relative z-10 cursor-pointer whitespace-nowrap rounded-full px-1 py-1.5 text-[11px] font-medium transition-[color,transform] duration-200 active:scale-95 sm:text-xs ${
                            i === index
                                ? o.text
                                : "text-night-700/70 hover:text-night-900 dark:text-cream-50/70 dark:hover:text-cream-50"
                        }`}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
