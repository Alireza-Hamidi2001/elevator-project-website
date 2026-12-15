// app/dashboard/admin/reviews/ReviewFilter.jsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function ReviewFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const currentStatus = searchParams.get("status") || "pending";

    const statuses = [
        { value: "pending", label: "در انتظار بررسی" },
        { value: "approved", label: "تایید شده" },
        { value: "rejected", label: "رد شده" },
        { value: "all", label: "همه نظرات" },
    ];

    function handleFilter(status) {
        const params = new URLSearchParams(searchParams);
        if (status === "pending") {
            params.delete("status"); // پیش‌فرض نیازی به پارامتر نداره
        } else {
            params.set("status", status);
        }
        params.delete("page"); // ریست کردن صفحه با تغییر فیلتر
        router.push(`?${params.toString()}`);
    }

    return (
        <div className="flex flex-wrap items-center gap-2 mb-6">
            {statuses.map((s) => (
                <button
                    key={s.value}
                    onClick={() => handleFilter(s.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentStatus === s.value
                            ? "text-blue-400 border border-blue-500/30 bg-blue-600/20 shadow-sm"
                            : "border border-amber-800/20 hover:cursor-pointer dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700  hover:border-amber-800/40 dark:hover:border-night-700/40 dark:text-cream-50 hover:bg-blue-600/20  dark:hover:bg-night-700"
                    }`}
                >
                    {s.label}
                </button>
            ))}
        </div>
    );
}
