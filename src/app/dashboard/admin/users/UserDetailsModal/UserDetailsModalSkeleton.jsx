// app/dashboard/admin/users/UserDetailsModalSkeleton.jsx
"use client";

import Skeleton from "@/app/components/Skeleton";

const FIELD_BOX_H = 44;

function FieldRowSkeleton({ label }) {
    return (
        <div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
            <span className="text-sm font-medium text-night-800 sm:pt-2.5 dark:text-cream-50/90">
                {label}
            </span>
            <Skeleton
                variant="rect"
                width="100%"
                height={FIELD_BOX_H}
                className="rounded-xl"
            />
        </div>
    );
}

function StatSkeleton({ label, withNote = false }) {
    return (
        <div className="min-w-0 sm:flex-1 sm:border-s sm:border-night-700/10 sm:ps-4 sm:first:border-s-0 sm:first:ps-0 dark:sm:border-cream-50/10">
            <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                {label}
            </p>
            <div className="mt-1">
                <Skeleton
                    variant="text"
                    width={80}
                    height={20}
                />
            </div>
            {withNote && (
                <div className="mt-0.5">
                    <Skeleton
                        variant="text"
                        width={60}
                        height={16}
                    />
                </div>
            )}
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
                            <Skeleton
                                variant="circle"
                                width={96}
                                height={96}
                                className="ring-4 ring-white dark:ring-night-800"
                            />
                            <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-white dark:ring-night-800 bg-gray-300 dark:bg-night-700" />
                        </div>

                        <div className="flex items-center gap-2 pb-1">
                            <Skeleton
                                variant="rect"
                                width={80}
                                height={38}
                                className="rounded-xl"
                            />
                            <Skeleton
                                variant="rect"
                                width={80}
                                height={38}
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
                                height={28}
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
                                height={20}
                            />
                        </div>
                    </div>

                    {/* آمار */}
                    <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-b border-night-700/10 pb-5 sm:flex dark:border-cream-50/10">
                        <StatSkeleton label="تاریخ عضویت" />
                        <StatSkeleton label="شروع قرارداد" />
                        <StatSkeleton label="پایان قرارداد" />
                        <StatSkeleton
                            label="وضعیت قرارداد"
                            withNote
                        />
                    </div>

                    {/* فیلدها */}
                    <div className="divide-y divide-night-700/10 dark:divide-cream-50/10">
                        <div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
                            <span className="text-sm font-medium text-night-800 sm:pt-2.5 dark:text-cream-50/90">
                                نام و نام خانوادگی
                            </span>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Skeleton
                                    variant="rect"
                                    width="100%"
                                    height={FIELD_BOX_H}
                                    className="rounded-xl"
                                />
                                <Skeleton
                                    variant="rect"
                                    width="100%"
                                    height={FIELD_BOX_H}
                                    className="rounded-xl"
                                />
                            </div>
                        </div>

                        <FieldRowSkeleton label="ایمیل" />
                        <FieldRowSkeleton label="شماره موبایل" />
                        <FieldRowSkeleton label="کد ملی" />
                        <FieldRowSkeleton label="جنسیت" />
                        <FieldRowSkeleton label="سمت / شغل" />

                        <div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
                            <span className="text-sm font-medium text-night-800 sm:pt-2.5 dark:text-cream-50/90">
                                آدرس
                            </span>
                            <Skeleton
                                variant="rect"
                                width="100%"
                                height={68}
                                className="rounded-xl"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
