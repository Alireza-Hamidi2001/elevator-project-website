"use client";

import { useEffect, useRef, useState } from "react";

export default function AutoTabs({ options, value, onChange, busy, label }) {
    const listRef = useRef(null);
    const buttonRefs = useRef({});
    const [pill, setPill] = useState(null);
    const active = options.find((o) => o.value === value) ?? options[0];

    useEffect(() => {
        const list = listRef.current;
        const button = buttonRefs.current[active.value];
        if (!list || !button) return;

        const measure = () =>
            setPill({ left: button.offsetLeft, width: button.offsetWidth });

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        observer.observe(button);
        return () => observer.disconnect();
    }, [active.value]);

    useEffect(() => {
        buttonRefs.current[active.value]?.scrollIntoView({
            block: "nearest",
            inline: "nearest",
        });
    }, [active.value]);

    return (
        <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
            <div
                ref={listRef}
                role="group"
                aria-label={label}
                aria-busy={busy}
                className="relative flex w-max gap-1 p-0.5 rounded-full bg-night-700/5 dark:bg-cream-50/5"
            >
                {pill && (
                    <span
                        aria-hidden="true"
                        style={{ left: pill.left, width: pill.width }}
                        className={`absolute top-0.5 bottom-0.5 rounded-full ring-1 ring-inset transition-all duration-300 ease-out motion-reduce:transition-none ${active.pill}`}
                    />
                )}

                {options.map((option) => {
                    const selected = option.value === active.value;
                    return (
                        <button
                            key={option.value}
                            ref={(el) => {
                                buttonRefs.current[option.value] = el;
                            }}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => !selected && onChange(option.value)}
                            className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[10px] sm:text-[11px] leading-4 cursor-pointer transition-colors ${
                                selected
                                    ? option.text
                                    : "text-night-700/70 dark:text-cream-50/60"
                            }`}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
