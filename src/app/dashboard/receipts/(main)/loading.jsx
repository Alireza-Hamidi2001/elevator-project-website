// app/dashboard/receipts/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

function ReceiptCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون وصولی ۴۸×۴۸ */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-gray-100 sm:h-12 sm:w-12 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* عنوان/شماره + مشتری */}
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={160}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={200}
                        height={12}
                    />
                </div>

                {/* مبلغ + تاریخ */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="text"
                        width={110}
                        height={18}
                    />
                    <Skeleton
                        variant="text"
                        width={110}
                        height={11}
                    />
                </div>

                {/* دکمه‌ی شورون */}
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 dark:border-white/20 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={12}
                        height={12}
                    />
                </span>
            </div>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            وصولی‌ها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست وصولی‌های ثبت‌شده.
                        </p>
                    </div>
                    <span className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm text-blue-500 shadow-sm">
                        + ثبت وصولی
                    </span>
                </div>

                {/* سرچ + خروجی اکسل — skeleton */}
                <div className="flex flex-wrap items-center gap-3">
                    <Skeleton
                        variant="rect"
                        width="60%"
                        height={44}
                        className="rounded-md"
                    />
                    <Skeleton
                        variant="rect"
                        width={120}
                        height={44}
                        className="rounded-md"
                    />
                </div>

                {/* لیست وصولی‌ها — skeleton */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <ReceiptCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
