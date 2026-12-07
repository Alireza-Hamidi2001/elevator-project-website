// app/dashboard/admin/FinanceFilter.jsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import CustomSelect from "@/app/components/CustomSelect";
import { estedad } from "@/app/_fonts/fonts";
import { FaSpinner } from "react-icons/fa"; // 👈 برای لودر

export default function FinanceFilter({
    year,
    years,
    month,
    months,
    onFilterChange, // 👈 تابع جدید
    isPending, // 👈 وضعیت جدید
}) {
    // اگر onFilterChange پاس داده نشده باشد، از router استفاده کن (پشتیبانی از کد قبلی)
    const router = useRouter();
    const searchParams = useSearchParams();

    function updateParam(key, value) {
        if (onFilterChange) {
            onFilterChange(key, value);
        } else {
            const params = new URLSearchParams(searchParams);
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
            router.push(`?${params.toString()}`);
        }
    }

    const yearOptions = years.map((y) => ({
        value: String(y),
        label: String(y),
    }));

    const monthOptions = [
        { value: "annual", label: "گزارش سالانه" },
        ...months.map((m) => ({
            value: String(m.index),
            label: m.label,
        })),
    ];

    return (
        <div
            className={`${estedad.className} flex flex-wrap items-center gap-2`}
        >
            <div className="w-28">
                <CustomSelect
                    value={String(year)}
                    onChange={(v) => updateParam("year", v)}
                    options={yearOptions}
                    placeholder="سال"
                />
            </div>
            <div className="w-36">
                <CustomSelect
                    value={String(month)}
                    onChange={(v) => updateParam("month", v)}
                    options={monthOptions}
                    placeholder="ماه"
                />
            </div>
            {/* 👈 نمایش اسپینر کوچک کنار فیلترها */}
            {isPending && (
                <FaSpinner className="h-4 w-4 animate-spin text-night-700/60 dark:text-cream-50/60" />
            )}
        </div>
    );
}
