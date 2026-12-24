// app/dashboard/admin/users/UserContractFilter.jsx
"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    CONTRACT_FILTER_OPTIONS,
    parseContractFilter,
} from "@/_lib/contractFilter";

// رنگ پس‌زمینه‌ی متحرک و متن دکمه‌ی فعال (کلاس‌ها باید کامل نوشته شوند)
const THEME = {
    all: {
        pill: "bg-blue-500/15 ring-blue-500/50",
        text: "text-blue-600 dark:text-blue-400",
    },
    warning: {
        pill: "bg-amber-500/20 ring-amber-600/60",
        text: "text-amber-700 dark:text-amber-400",
    },
    expired: {
        pill: "bg-red-500/15 ring-red-500/50",
        text: "text-red-600 dark:text-red-400",
    },
    ok: {
        pill: "bg-emerald-500/15 ring-emerald-600/50",
        text: "text-emerald-700 dark:text-emerald-400",
    },
};

export default function UserContractFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const urlValue = parseContractFilter(searchParams.get("contract")) ?? "all";
    // دکمه‌ی فعال بلافاصله عوض می‌شود و منتظر سرور نمی‌ماند
    const [current, setCurrent] = useOptimistic(urlValue);
    // جهت حرکت، برای اینکه لبه‌ی جلویی سریع‌تر از لبه‌ی عقبی برود
    const [forward, setForward] = useState(true);

    const count = CONTRACT_FILTER_OPTIONS.length;
    const indexOf = (value) =>
        CONTRACT_FILTER_OPTIONS.findIndex((o) => o.value === value);
    const index = indexOf(current);

    function select(value) {
        if (value === current) return;
        setForward(indexOf(value) > index);

        const params = new URLSearchParams(searchParams);
        if (value === "all") params.delete("contract");
        else params.set("contract", value);
        params.delete("page"); // با تغییر فیلتر به صفحه اول برگرد

        startTransition(() => {
            setCurrent(value);
            router.push(`?${params.toString()}`, { scroll: false });
        });
    }

    const fast = "220ms cubic-bezier(0.3, 0.7, 0.2, 1)";
    const slow = "380ms cubic-bezier(0.34, 1.3, 0.64, 1) 40ms";

    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-xs font-medium text-night-700 dark:text-cream-50">
                وضعیت قرارداد:
            </span>

            <div
                role="group"
                aria-label="فیلتر وضعیت قرارداد"
                aria-busy={isPending}
                className="w-full rounded-full border border-amber-800/20 bg-cream-50 p-1 dark:border-night-700 dark:bg-night-800 sm:w-96"
            >
                <div className="relative grid grid-cols-4">
                    {/* پس‌زمینه‌ی متحرک */}
                    <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 rounded-full shadow-sm ring-1 ring-inset motion-reduce:!transition-none ${THEME[current].pill}`}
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
                    {CONTRACT_FILTER_OPTIONS.map((o) => (
                        <button
                            key={o.value}
                            type="button"
                            aria-pressed={current === o.value}
                            onClick={() => select(o.value)}
                            className={`relative z-10 cursor-pointer whitespace-nowrap rounded-full px-1 py-1.5 text-[11px] font-medium transition-[color,transform] duration-200 active:scale-95 sm:text-xs ${
                                current === o.value
                                    ? THEME[o.value].text
                                    : "text-night-700/70 hover:text-night-900 dark:text-cream-50/70 dark:hover:text-cream-50"
                            }`}
                        >
                            {o.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
