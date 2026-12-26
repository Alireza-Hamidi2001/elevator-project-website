// app/dashboard/admin/ticketInbox/TicketFilter.jsx
"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SlidingTabs from "@/app/components/SlidingTabs";

const BLUE = {
    pill: "bg-blue-500/15 ring-blue-500/50",
    text: "text-blue-600 dark:text-blue-400",
};
const AMBER = {
    pill: "bg-amber-800/20 ring-amber-700/60",
    text: "text-amber-700 dark:text-amber-500",
};

const STATUSES = [
    { value: "all", label: "همه وضعیت‌ها", ...BLUE },
    { value: "open", label: "باز", ...BLUE },
    { value: "closed", label: "بسته‌شده", ...BLUE },
];

const CATEGORIES = [
    { value: "all", label: "همه موضوعات", ...AMBER },
    { value: "technical", label: "فنی و خرابی", ...AMBER },
    { value: "financial", label: "مالی و صورتحساب", ...AMBER },
    { value: "periodic", label: "سرویس دوره‌ای", ...AMBER },
    { value: "extension", label: "تمدید", ...AMBER },
];

export default function TicketFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    // هر دو فیلتر با هم نگه داشته می‌شوند تا کلیک‌های پشت سر هم همدیگر را پاک نکنند
    const [current, setCurrent] = useOptimistic({
        status: searchParams.get("status") || "all",
        category: searchParams.get("category") || "all",
    });

    function updateParams(key, value) {
        const next = { ...current, [key]: value };
        const params = new URLSearchParams(searchParams);
        for (const [name, v] of Object.entries(next)) {
            if (v === "all") params.delete(name);
            else params.set(name, v);
        }
        params.delete("page"); // با تغییر فیلتر به صفحه اول برگرد

        startTransition(() => {
            setCurrent(next);
            router.push(`?${params.toString()}`, { scroll: false });
        });
    }

    return (
        <div className="flex flex-col gap-3 mb-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <span className="w-16 shrink-0 text-xs font-medium text-night-700 dark:text-cream-50">
                    وضعیت:
                </span>
                <SlidingTabs
                    options={STATUSES}
                    value={current.status}
                    onChange={(v) => updateParams("status", v)}
                    busy={isPending}
                    label="فیلتر وضعیت تیکت"
                    className="sm:w-80"
                />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <span className="w-16 shrink-0 text-xs font-medium text-night-700 dark:text-cream-50">
                    موضوع:
                </span>
                {/* در صفحه‌ی باریک به صورت افقی اسکرول می‌شود */}
                <div className="min-w-0 flex-1 overflow-x-auto">
                    <div className="min-w-[34rem] max-w-2xl">
                        <SlidingTabs
                            options={CATEGORIES}
                            value={current.category}
                            onChange={(v) => updateParams("category", v)}
                            busy={isPending}
                            label="فیلتر موضوع تیکت"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
