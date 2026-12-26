// app/dashboard/admin/ticketInbox/TicketFilter.jsx
"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AutoTabs from "./AutoTabs";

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
        params.delete("page");

        startTransition(() => {
            setCurrent(next);
            router.push(`?${params.toString()}`, { scroll: false });
        });
    }

    return (
        <div className="mb-6 flex flex-col gap-2">
            <div className="flex flex-col gap-2 min-w-0">
                <span className="text-[0.6rem] sm:text-xs text-night-700 dark:text-cream-50">
                    وضعیت:
                </span>
                <AutoTabs
                    options={STATUSES}
                    value={current.status}
                    onChange={(v) => updateParams("status", v)}
                    busy={isPending}
                    label="فیلتر وضعیت تیکت"
                />
            </div>

            <div className="flex flex-col gap-2 min-w-0">
                <span className="text-[0.6rem] sm:text-xs text-night-700 dark:text-cream-50">
                    موضوع:
                </span>
                <AutoTabs
                    options={CATEGORIES}
                    value={current.category}
                    onChange={(v) => updateParams("category", v)}
                    busy={isPending}
                    label="فیلتر موضوع تیکت"
                />
            </div>
        </div>
    );
}
