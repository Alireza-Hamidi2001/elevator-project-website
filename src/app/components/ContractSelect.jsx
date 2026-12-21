// app/components/ContractSelect.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { FaChevronDown, FaCheck } from "react-icons/fa";
import { estedad } from "../_fonts/fonts";
import PersianNumber from "@/app/components/PersianNumber";

const STATUS = {
    draft: { label: "پیش‌نویس", dot: "bg-amber-500" },
    active: { label: "فعال", dot: "bg-emerald-500" },
};

const formatNumber = (n) =>
    n?.toLocaleString("fa-IR", { useGrouping: false }) || "—";

export default function ContractSelect({
    name,
    value,
    onChange,
    contracts = [],
    placeholder = "انتخاب قرارداد...",
    error,
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        }
        function handleEscape(e) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const selected = contracts.find((c) => c.id === value);

    return (
        <div
            ref={ref}
            className={`relative ${estedad.className}`}
        >
            <input
                type="hidden"
                name={name}
                value={value || ""}
            />

            <button
                type="button"
                onClick={() => setOpen((p) => !p)}
                aria-haspopup="listbox"
                aria-expanded={open}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-sm border bg-white px-3 py-2 text-right text-sm outline-none transition-colors duration-200 dark:bg-night-800
                    ${
                        error
                            ? "border-red-500 focus-visible:ring-4 focus-visible:ring-red-500/15"
                            : open
                            ? "border-night-700/30 ring-4 ring-night-700/5 dark:border-cream-50/30 dark:ring-cream-50/5"
                            : "border-night-700/10 hover:border-night-700/25 focus-visible:border-night-700/30 focus-visible:ring-4 focus-visible:ring-night-700/5 dark:border-cream-50/10 dark:hover:border-cream-50/25 dark:focus-visible:border-cream-50/30 dark:focus-visible:ring-cream-50/5"
                    }
                `}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-3">
                        <Avatar
                            avatarUrl={selected.user_avatar}
                            initial={selected.user_initial}
                        />
                        <span className="flex min-w-0 flex-col">
                            <span className="truncate font-semibold text-night-900 dark:text-cream-50">
                                {selected.user_name || "—"}
                            </span>
                            <span className="truncate text-xs text-night-700/50 dark:text-cream-50/50">
                                قرارداد {formatNumber(selected.contract_number)}
                            </span>
                        </span>
                    </span>
                ) : (
                    <span className="text-night-700/40 dark:text-cream-50/40">
                        {placeholder}
                    </span>
                )}

                <FaChevronDown
                    className={`ml-1 h-3 w-3 shrink-0 text-night-700/40 transition-transform duration-200 dark:text-cream-50/40 ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            <div
                className={`absolute z-50 mt-2 w-full rounded-xl border border-night-700/10 bg-white p-1.5 shadow-lg shadow-night-900/5 transition-all duration-150 ease-out dark:border-cream-50/10 dark:bg-night-800 dark:shadow-black/30
                    ${
                        open
                            ? "visible translate-y-0 opacity-100"
                            : "pointer-events-none invisible -translate-y-1 opacity-0"
                    }
                `}
            >
                <ul
                    role="listbox"
                    className="max-h-72 space-y-0.5 overflow-y-auto"
                >
                    {contracts.length === 0 && (
                        <li className="px-3 py-6 text-center text-sm text-night-700/40 dark:text-cream-50/40">
                            قراردادی موجود نیست.
                        </li>
                    )}
                    {contracts.map((c) => {
                        const isSelected = value === c.id;
                        const status = STATUS[c.status] || STATUS.draft;
                        return (
                            <li key={c.id}>
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(c.id);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-right outline-none transition-colors ${
                                        isSelected
                                            ? "bg-night-700/5 dark:bg-cream-50/10"
                                            : "hover:bg-night-700/[0.03] focus-visible:bg-night-700/[0.03] dark:hover:bg-cream-50/5 dark:focus-visible:bg-cream-50/5"
                                    }`}
                                >
                                    <Avatar
                                        avatarUrl={c.user_avatar}
                                        initial={c.user_initial}
                                    />

                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-night-900 dark:text-cream-50">
                                            {c.user_name || "—"}
                                        </span>
                                        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-night-700/50 dark:text-cream-50/50">
                                            <span>
                                                قرارداد{" "}
                                                {formatNumber(
                                                    c.contract_number,
                                                )}
                                            </span>
                                            {c.user_phone && (
                                                <>
                                                    <span aria-hidden="true">
                                                        ·
                                                    </span>
                                                    <span dir="ltr">
                                                        <PersianNumber
                                                            value={c.user_phone}
                                                        />
                                                    </span>
                                                </>
                                            )}
                                        </span>
                                    </span>

                                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-night-700/60 dark:text-cream-50 bg-green-400/20 rounded-full py-1 px-3 border border-green-400/50">
                                        <span
                                            className={`h-2 w-2 rounded-full ${status.dot}`}
                                        />
                                        {status.label}
                                    </span>

                                    {/* جای تیک همیشه رزرو است تا ستون وضعیت جابه‌جا نشود */}
                                    <FaCheck
                                        aria-hidden="true"
                                        className={`h-3 w-3 shrink-0 text-night-900 dark:text-green-400 ${
                                            isSelected
                                                ? "opacity-100"
                                                : "opacity-0"
                                        }`}
                                    />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

function Avatar({ avatarUrl, initial }) {
    return (
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-night-700/5 text-sm font-semibold text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
            {avatarUrl ? (
                <Image
                    src={avatarUrl}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                />
            ) : (
                <span aria-hidden="true">{initial || "?"}</span>
            )}
        </span>
    );
}
