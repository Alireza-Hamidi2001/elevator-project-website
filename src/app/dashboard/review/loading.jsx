// app/dashboard/user/review/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { FaPlus } from "react-icons/fa";

function ReviewCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-night-700/10 bg-white shadow-sm dark:border-cream-50/10 dark:bg-night-800">
            <div className="flex w-full items-center justify-between gap-3 px-5 py-4 text-right">
                {/* پیل وضعیت + ستاره‌ها */}
                <div className="flex items-center gap-2">
                    <Skeleton
                        variant="rect"
                        width={90}
                        height={24}
                        className="rounded-md"
                    />
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Skeleton
                                key={s}
                                variant="circle"
                                width={14}
                                height={14}
                            />
                        ))}
                    </div>
                </div>

                {/* تاریخ + فلش */}
                <div className="flex items-center gap-3">
                    <Skeleton
                        variant="text"
                        width={130}
                        height={12}
                    />
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/10 dark:border-night-700 dark:bg-night-800">
                        <Skeleton
                            variant="circle"
                            width={12}
                            height={12}
                        />
                    </span>
                </div>
            </div>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm min-h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            نظرات من
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست نظراتی که تاکنون ثبت کرده‌اید و وضعیت بررسی
                            آن‌ها.
                        </p>
                    </div>

                    {/* دکمه ثبت نظر جدید — غیرفعال (span) */}
                    <span className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-800/20 rounded-lg text-sm font-medium border border-blue-300/20 dark:border-blue-300/40 text-blue-600 dark:text-blue-300 whitespace-nowrap">
                        <FaPlus className="h-3 w-3" />
                        ثبت نظر جدید
                    </span>
                </div>

                {/* لیست نظرات — skeleton */}
                <div className="flex flex-col gap-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <ReviewCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
