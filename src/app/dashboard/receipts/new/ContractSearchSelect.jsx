// app/dashboard/receipts/new/ContractSearchSelect.jsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
    FaCheck,
    FaChevronDown,
    FaFileContract,
    FaSearch,
} from "react-icons/fa";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// ارقام فارسی/عربی → لاتین، و یکسان‌سازی «ي/ك»، تا جستجو با هر کیبوردی کار کند
function normalize(value) {
    return String(value ?? "")
        .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .toLowerCase()
        .trim();
}

function contractLabel(number) {
    return number
        ? `قرارداد شماره ${Number(number).toLocaleString("fa-IR")}`
        : "قرارداد بدون شماره";
}

function Avatar({ contract, size = "md" }) {
    const sizeCls = size === "sm" ? "h-8 w-8 text-xs" : "h-11 w-11 text-sm";
    return (
        <span
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-700/40 bg-sky-100 font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 ${sizeCls}`}
        >
            {contract.avatarUrl ? (
                <Image
                    src={contract.avatarUrl}
                    alt=""
                    fill
                    className="object-cover"
                />
            ) : (
                <span aria-hidden="true">
                    {contract.customer?.charAt(0) || "?"}
                </span>
            )}
        </span>
    );
}

/**
 * انتخاب قرارداد با جستجوی زنده‌ی داخل پنل.
 * contracts: [{ id, number, customer, phone, nationalId, avatarUrl, ... }]
 * یک input مخفی با نام `name` مقدار انتخاب‌شده را همراه فرم می‌فرستد.
 */
export default function ContractSearchSelect({
    contracts,
    value,
    onChange,
    error,
    name = "contract_id",
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const ref = useRef(null);

    const selected = contracts.find((c) => c.id === value) ?? null;

    // بستن با کلیک بیرون یا Escape
    useEffect(() => {
        function onDown(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        function onKey(e) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    // متن جستجو یک بار برای هر قرارداد ساخته می‌شود؛ با هر حرف فقط includes اجرا می‌شود
    const index = useMemo(
        () =>
            contracts.map((contract) => ({
                contract,
                text: normalize(
                    `${contract.customer} ${contract.number ?? ""} ${
                        contract.phone ?? ""
                    } ${contract.nationalId ?? ""}`,
                ),
            })),
        [contracts],
    );

    const filtered = useMemo(() => {
        const tokens = normalize(query).split(/\s+/).filter(Boolean);
        if (tokens.length === 0) return contracts;
        return index
            .filter((item) => tokens.every((t) => item.text.includes(t)))
            .map((item) => item.contract);
    }, [index, contracts, query]);

    function pick(contract) {
        onChange(contract.id);
        setQuery("");
        setOpen(false);
    }

    return (
        <div
            ref={ref}
            className="relative bg-cream-200/50 dark:bg-night-700/50"
        >
            <input
                type="hidden"
                name={name}
                value={value || ""}
            />

            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((p) => !p)}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-sm rounded-md border transition-all duration-300 outline-none focus:ring-1 ${
                    error
                        ? "border-red-500 focus:ring-red-500/50"
                        : "border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50 hover:border-night-700/30 dark:hover:border-cream-50/30"
                } ${
                    open
                        ? "bg-cream-100 dark:bg-night-800 ring-2 ring-blue-500/20"
                        : "bg-transparent"
                } text-night-700 dark:text-cream-50`}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-3">
                        <Avatar
                            contract={selected}
                            size="sm"
                        />
                        <span className="min-w-0 flex flex-col text-right">
                            <span className="truncate text-sm font-medium text-night-900 dark:text-cream-50">
                                {selected.customer}
                            </span>
                            <span className="truncate text-[11px] text-night-700/60 dark:text-cream-50/60">
                                {contractLabel(selected.number)}
                            </span>
                        </span>
                    </span>
                ) : (
                    <span className="text-night-700/40 dark:text-cream-50/40">
                        قرارداد موردنظر را انتخاب کنید
                    </span>
                )}
                <span className="border border-amber-800/30 dark:border-white/20 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-800/10 text-night-700/70 dark:bg-night-700 dark:text-cream-50/70">
                    <FaChevronDown
                        className={`w-3 h-3 transition-transform duration-300 ${
                            open
                                ? "rotate-180 text-blue-500"
                                : "text-night-700/40 dark:text-cream-50/40"
                        }`}
                    />
                </span>
            </button>

            {open && (
                <div className="absolute z-50 w-full mt-1.5 bg-white dark:bg-night-800 border border-night-700/10 dark:border-cream-50/10 rounded-lg shadow-xl overflow-hidden">
                    <div className="relative p-2 border-b border-night-700/10 dark:border-cream-50/10">
                        <FaSearch
                            aria-hidden="true"
                            className="pointer-events-none absolute start-5 top-1/2 h-3 w-3 -translate-y-1/2 text-night-700/40 dark:text-cream-50/40"
                        />
                        <input
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="جستجو بر اساس نام، شماره قرارداد، تلفن یا کد ملی..."
                            aria-label="جستجوی قرارداد"
                            className="w-full border rounded-md ps-8 pe-3 py-2 text-sm bg-transparent outline-none focus:ring-1 border-night-700/10 dark:border-cream-50/10 focus:ring-blue-500/50"
                        />
                    </div>

                    <ul
                        role="listbox"
                        className="max-h-80 overflow-y-auto py-1"
                    >
                        {filtered.length === 0 && (
                            <li className="px-3 py-6 text-center text-sm text-night-700/50 dark:text-cream-50/50">
                                قراردادی یافت نشد.
                            </li>
                        )}
                        {filtered.map((contract) => {
                            const isSelected = contract.id === value;
                            return (
                                <li key={contract.id}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => pick(contract)}
                                        className={`w-full flex items-center gap-3 px-3 py-2 text-right transition-colors duration-150 ${
                                            isSelected
                                                ? "bg-blue-50 dark:bg-blue-900/30"
                                                : "hover:bg-cream-100 dark:hover:bg-night-700"
                                        }`}
                                    >
                                        <Avatar contract={contract} />

                                        <span className="min-w-0 flex-1 flex flex-col">
                                            <span
                                                className={`truncate text-sm font-medium ${
                                                    isSelected
                                                        ? "text-blue-700 dark:text-blue-300"
                                                        : "text-night-900 dark:text-cream-50"
                                                }`}
                                            >
                                                {contract.customer}
                                            </span>
                                            <span className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-night-700/60 dark:text-cream-50/55">
                                                <FaFileContract className="h-2.5 w-2.5 opacity-60" />
                                                {contractLabel(contract.number)}
                                            </span>
                                        </span>

                                        {isSelected && (
                                            <FaCheck className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
