// app/dashboard/admin/users/UserDetailsModalSkeleton.jsx
"use client";

import Skeleton from "@/app/components/Skeleton";
import { estedad } from "@/app/_fonts/fonts";
import {
    FaPhone,
    FaEnvelope,
    FaIdCard,
    FaVenusMars,
    FaBriefcase,
    FaMapMarkerAlt,
} from "react-icons/fa";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

// همان ساختار FieldRow
function FieldRowSkeleton({
    label,
    icon: Icon,
    ltr = false,
    multiline = false,
}) {
    return (
        <div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
            <span className="text-sm font-medium text-night-800 sm:pt-2.5 dark:text-cream-50/90">
                {label}
            </span>
            <div
                className={`flex gap-2.5 rounded-xl border border-night-700/10 bg-cream-50/50 px-3.5 py-2.5 shadow-sm dark:border-cream-50/10 dark:bg-night-900/50 ${
                    multiline ? "items-start" : "items-center"
                }`}
            >
                {Icon && (
                    <Icon
                        className={`h-4 w-4 shrink-0 text-night-700/50 dark:text-cream-50/50 ${
                            multiline ? "mt-1" : ""
                        }`}
                        aria-hidden="true"
                    />
                )}
                <div className="min-w-0 flex-1">
                    <Skeleton
                        variant="text"
                        width={ltr ? "60%" : "70%"}
                        height={14}
                    />
                </div>
            </div>
        </div>
    );
}

// همان Stat
function StatSkeleton({ label }) {
    return (
        <div className="min-w-0 sm:flex-1 sm:border-s sm:border-night-700/10 sm:ps-4 sm:first:border-s-0 sm:first:ps-0 dark:sm:border-cream-50/10">
            <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                {label}
            </p>
            <div className="mt-1">
                <Skeleton
                    variant="text"
                    width={80}
                    height={14}
                />
            </div>
        </div>
    );
}

export default function UserDetailsModalSkeleton() {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
                {/* بنر h-20 */}
                <div
                    aria-hidden="true"
                    className="relative h-20 overflow-hidden bg-gray-100 dark:bg-night-900/40"
                />

                <div className="px-6 pb-2 sm:px-8">
                    {/* آواتار + دکمه‌های سریع */}
                    <div className="relative -mt-12 flex items-end justify-between gap-3">
                        <div className="relative">
                            {/* آواتار ۹۶×۹۶ + ring-4 */}
                            <Skeleton
                                variant="circle"
                                width={96}
                                height={96}
                                className="ring-4 ring-white dark:ring-night-800"
                            />
                            {/* نشانگر وضعیت ۲۴×۲۴ */}
                            <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-white dark:ring-night-800 bg-gray-300 dark:bg-night-700" />
                        </div>

                        {/* دکمه‌های تماس/ایمیل */}
                        <div className="flex items-center gap-2 pb-1">
                            <Skeleton
                                variant="rect"
                                width={80}
                                height={36}
                                className="rounded-xl"
                            />
                            <Skeleton
                                variant="rect"
                                width={80}
                                height={36}
                                className="rounded-xl"
                            />
                        </div>
                    </div>

                    {/* نام + پیل‌ها */}
                    <div className="mt-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Skeleton
                                variant="text"
                                width={160}
                                height={24}
                            />
                            <Skeleton
                                variant="rect"
                                width={60}
                                height={20}
                                className="rounded-full"
                            />
                            <Skeleton
                                variant="rect"
                                width={50}
                                height={20}
                                className="rounded-full"
                            />
                        </div>
                        <div className="mt-1.5">
                            <Skeleton
                                variant="text"
                                width={100}
                                height={14}
                            />
                        </div>
                    </div>

                    {/* آمار: ۴ آیتم */}
                    <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-b border-night-700/10 pb-5 sm:flex dark:border-cream-50/10">
                        <StatSkeleton label="تاریخ عضویت" />
                        <StatSkeleton label="شروع قرارداد" />
                        <StatSkeleton label="پایان قرارداد" />
                        <StatSkeleton label="وضعیت قرارداد" />
                    </div>

                    {/* فیلدها */}
                    <div className="divide-y divide-night-700/10 dark:divide-cream-50/10">
                        {/* نام و نام خانوادگی: دو FieldBox */}
                        <div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
                            <span className="text-sm font-medium text-night-800 sm:pt-2.5 dark:text-cream-50/90">
                                نام و نام خانوادگی
                            </span>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Skeleton
                                    variant="rect"
                                    width="100%"
                                    height={42}
                                    className="rounded-xl"
                                />
                                <Skeleton
                                    variant="rect"
                                    width="100%"
                                    height={42}
                                    className="rounded-xl"
                                />
                            </div>
                        </div>

                        <FieldRowSkeleton
                            label="ایمیل"
                            icon={FaEnvelope}
                            ltr
                        />
                        <FieldRowSkeleton
                            label="شماره موبایل"
                            icon={FaPhone}
                            ltr
                        />
                        <FieldRowSkeleton
                            label="کد ملی"
                            icon={FaIdCard}
                        />
                        <FieldRowSkeleton
                            label="جنسیت"
                            icon={FaVenusMars}
                        />
                        <FieldRowSkeleton
                            label="سمت / شغل"
                            icon={FaBriefcase}
                        />
                        <FieldRowSkeleton
                            label="آدرس"
                            icon={FaMapMarkerAlt}
                            multiline
                        />
                    </div>
                </div>
            </div>

            {/* فوتر */}
            <div className="flex shrink-0 justify-end border-t border-night-700/10 px-6 py-4 sm:px-8 dark:border-cream-50/10">
                <Skeleton
                    variant="rect"
                    width={80}
                    height={40}
                    className="rounded-sm"
                />
            </div>
        </div>
    );
}
