// app/dashboard/admin/reviews/ReviewFilter.jsx
"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SlidingTabs from "@/app/components/SlidingTabs";

const STATUSES = [
    {
        value: "pending",
        label: "در انتظار بررسی",
        pill: "bg-amber-500/20 ring-amber-600/60",
        text: "text-amber-700 dark:text-amber-400",
    },
    {
        value: "approved",
        label: "تایید شده",
        pill: "bg-emerald-500/15 ring-emerald-600/50",
        text: "text-emerald-700 dark:text-emerald-400",
    },
    {
        value: "rejected",
        label: "رد شده",
        pill: "bg-red-500/15 ring-red-500/50",
        text: "text-red-600 dark:text-red-400",
    },
    {
        value: "all",
        label: "همه نظرات",
        pill: "bg-blue-500/15 ring-blue-500/50",
        text: "text-blue-600 dark:text-blue-400",
    },
];

export default function ReviewFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    // دکمه‌ی فعال بلافاصله عوض می‌شود و منتظر سرور نمی‌ماند
    const [current, setCurrent] = useOptimistic(
        searchParams.get("status") || "pending",
    );

    function handleFilter(status) {
        const params = new URLSearchParams(searchParams);
        if (status === "pending") params.delete("status");
        else params.set("status", status);
        params.delete("page");

        startTransition(() => {
            setCurrent(status);
            router.push(`?${params.toString()}`, { scroll: false });
        });
    }

    return (
        <SlidingTabs
            options={STATUSES}
            value={current}
            onChange={handleFilter}
            busy={isPending}
            label="فیلتر وضعیت نظرات"
            className="sm:w-[28rem]"
        />
    );
}
