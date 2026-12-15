// app/dashboard/admin/users/UserContractFilter.jsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
    CONTRACT_FILTER_OPTIONS,
    parseContractFilter,
} from "@/_lib/contractFilter";

// رنگ دکمه‌ی فعال بر اساس نوع وضعیت (کلاس‌ها باید کامل نوشته شوند)
const ACTIVE_CLASS = {
    all: "text-blue-500 border border-blue-500 bg-blue-600/20 shadow-sm",
    warning:
        "bg-amber-500/20 border border-amber-600 text-amber-700 dark:border-amber-500 dark:text-amber-400 shadow-sm",
    expired:
        "bg-red-500/15 border border-red-500 text-red-600 dark:text-red-400 shadow-sm",
    ok: "bg-emerald-500/15 border border-emerald-600 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400 shadow-sm",
};

export default function UserContractFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // وضعیت فعلی از URL (مقدار نامعتبر = همه)
    const current = parseContractFilter(searchParams.get("contract")) ?? "all";

    // تابع آپدیت پارامترها
    function updateParams(key, value) {
        const params = new URLSearchParams(searchParams);
        if (value === "all") {
            params.delete(key);
        } else {
            params.set(key, value);
        }
        params.delete("page"); // با تغییر فیلتر به صفحه اول برگرد
        router.push(`?${params.toString()}`);
    }

    return (
        <div className="flex flex-col gap-4">
            {/* فیلتر وضعیت قرارداد */}
            <div className="grid grid-cols-2 sm:grid-cols-[3fr_1fr_1fr_1fr_1fr] items-center gap-2">
                <span className="text-sm col-span-2 sm:col-auto font-medium text-night-700 dark:text-cream-50 ml-1">
                    وضعیت قرارداد:
                </span>
                {CONTRACT_FILTER_OPTIONS.map((o) => (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={current === o.value}
                        onClick={() => updateParams("contract", o.value)}
                        className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                            current === o.value
                                ? ACTIVE_CLASS[o.value]
                                : "border border-amber-800/20 dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700 dark:text-cream-50 hover:cursor-pointer hover:bg-amber-800/25 dark:hover:bg-night-700"
                        }`}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
