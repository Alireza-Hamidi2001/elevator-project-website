"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// سال بدون جداکننده‌ی هزارگان (۱۴۰۵ نه ۱٬۴۰۵)
const yearFormatter = new Intl.NumberFormat("fa-IR", { useGrouping: false });

const SELECT_CLASS =
    "rounded-lg border border-amber-800/20 bg-cream-50 px-3 py-1.5 text-xs font-medium text-night-700 transition-colors hover:cursor-pointer hover:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-60 sm:text-sm dark:border-night-700 dark:bg-night-800 dark:text-cream-50";

// year / month مقدارهای «انتخاب‌شده» هستند (از AdminDashboard می‌آیند)
export default function FinanceFilter({ year, years, month, months }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    // تابع آپدیت پارامترها (همان الگوی TicketFilter)
    function updateParams(key, value) {
        const params = new URLSearchParams(searchParams.toString());
        params.set(key, value);
        startTransition(() => {
            router.replace(`${pathname}?${params.toString()}`, {
                scroll: false,
            });
        });
    }

    return (
        <div
            className="flex flex-wrap items-center gap-2"
            aria-busy={isPending}
        >
            <label
                htmlFor="finance-year"
                className="sr-only"
            >
                سال
            </label>
            <select
                id="finance-year"
                value={year}
                disabled={isPending}
                onChange={(e) => updateParams("year", e.target.value)}
                className={SELECT_CLASS}
            >
                {[...years].reverse().map((y) => (
                    <option
                        key={y}
                        value={y}
                    >
                        {yearFormatter.format(y)}
                    </option>
                ))}
            </select>

            <label
                htmlFor="finance-month"
                className="sr-only"
            >
                ماه
            </label>
            <select
                id="finance-month"
                value={month}
                disabled={isPending}
                onChange={(e) => updateParams("month", e.target.value)}
                className={SELECT_CLASS}
            >
                <option value="annual">گزارش مالی سالانه</option>
                {months.map((m) => (
                    <option
                        key={m.index}
                        value={m.index}
                    >
                        {m.label}
                    </option>
                ))}
            </select>

            {isPending && (
                <span
                    role="status"
                    className="text-xs text-night-700/55 dark:text-cream-50/55"
                >
                    در حال به‌روزرسانی…
                </span>
            )}
        </div>
    );
}
