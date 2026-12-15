// app/components/ContractSelect.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
    FaChevronDown,
    FaCheck,
    FaFileContract,
    FaPhoneAlt,
} from "react-icons/fa";
import { estedad } from "../_fonts/fonts";

const STATUS_BADGE = {
    draft: {
        label: "پیش‌نویس",
        cls: "border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    active: {
        label: "فعال",
        cls: "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
};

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
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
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
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md border transition-all duration-300 outline-none focus:ring-1 
                    ${
                        error
                            ? "border-red-500 focus:ring-red-500/50"
                            : "border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50 hover:border-night-700/30 dark:hover:border-cream-50/30"
                    }
                    ${
                        open
                            ? "bg-cream-100 dark:bg-night-800 ring-2 ring-blue-500/20"
                            : "bg-transparent"
                    }
                    text-night-700 dark:text-cream-50
                `}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-2">
                        <Avatar
                            avatarUrl={selected.user_avatar}
                            initial={selected.user_initial}
                            size="sm"
                        />
                        <span className="min-w-0 flex flex-col text-right">
                            <span className="truncate text-sm font-medium">
                                قرارداد شماره{" "}
                                {selected.contract_number?.toLocaleString(
                                    "fa-IR",
                                ) || "—"}
                            </span>
                            <span className="truncate text-[11px] text-night-700/60 dark:text-cream-50/60">
                                {selected.user_name}
                            </span>
                        </span>
                    </span>
                ) : (
                    <span className="text-night-700/40 dark:text-cream-50/40">
                        {placeholder}
                    </span>
                )}

                <span className="border border-amber-800/30 dark:border-white/20 flex h-8 w-8 items-center justify-center rounded-full bg-amber-800/10 text-night-700/70 dark:bg-night-700 dark:text-cream-50/70 shrink-0">
                    <FaChevronDown
                        className={`w-3 h-3 transition-transform duration-300 ${
                            open
                                ? "rotate-180 text-blue-500"
                                : "text-night-700/40 dark:text-cream-50/40"
                        }`}
                    />
                </span>
            </button>

            <div
                className={`absolute z-50 w-full mt-1.5 bg-white dark:bg-night-800 border border-night-700/10 dark:border-cream-50/10 rounded-lg shadow-xl overflow-hidden transition-all duration-200 ease-out origin-top
                    ${
                        open
                            ? "opacity-100 scale-y-100 translate-y-0 visible"
                            : "opacity-0 scale-y-95 -translate-y-2 invisible pointer-events-none"
                    }
                `}
            >
                <ul className="max-h-72 overflow-y-auto py-1">
                    {contracts.length === 0 && (
                        <li className="px-3 py-4 text-center text-sm text-night-700/50 dark:text-cream-50/50">
                            قراردادی موجود نیست.
                        </li>
                    )}
                    {contracts.map((c) => {
                        const isSelected = value === c.id;
                        const st = STATUS_BADGE[c.status] || STATUS_BADGE.draft;
                        return (
                            <li key={c.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(c.id);
                                        setOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-right transition-colors duration-150 ${
                                        isSelected
                                            ? "bg-blue-50 dark:bg-blue-900/30"
                                            : "hover:bg-cream-100 dark:hover:bg-night-700"
                                    }`}
                                >
                                    <Avatar
                                        avatarUrl={c.user_avatar}
                                        initial={c.user_initial}
                                        size="md"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <FaFileContract className="h-3 w-3 text-primary-600 shrink-0" />
                                            <span className="truncate text-sm font-medium text-night-900 dark:text-cream-50">
                                                قرارداد شماره{" "}
                                                {c.contract_number?.toLocaleString(
                                                    "fa-IR",
                                                ) || "—"}
                                            </span>
                                            <span
                                                className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium shrink-0 ${st.cls}`}
                                            >
                                                {st.label}
                                            </span>
                                        </div>
                                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-night-700/60 dark:text-cream-50/60">
                                            <span className="truncate">
                                                {c.user_name}
                                            </span>
                                            {c.user_phone && (
                                                <span
                                                    className="inline-flex items-center gap-1"
                                                    dir="ltr"
                                                >
                                                    <FaPhoneAlt className="h-2.5 w-2.5" />
                                                    {c.user_phone}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <FaCheck className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

function Avatar({ avatarUrl, initial, size = "md" }) {
    const sizeCls = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
    return (
        <span
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/40 bg-sky-100 font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 ${sizeCls}`}
        >
            {avatarUrl ? (
                <Image
                    src={avatarUrl}
                    alt=""
                    fill
                    className="object-cover"
                />
            ) : (
                <span aria-hidden="true">{initial || "?"}</span>
            )}
        </span>
    );
}
