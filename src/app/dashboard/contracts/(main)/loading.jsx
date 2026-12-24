// app/dashboard/contracts/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

function ContractCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800 animate-[fadeInUp_350ms_ease-out]">
            {/* خلاصه‌ی Accordion — همان گرید و پدینگ */}
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آواتار ۴۸×۴۸ */}
                <Skeleton
                    variant="circle"
                    width={48}
                    height={48}
                    className="shrink-0"
                />

                {/* نام مشتری + شماره قرارداد */}
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={150}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={130}
                        height={13}
                    />
                </div>

                {/* پیل وضعیت + تاریخ‌ها */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="rect"
                        width={70}
                        height={24}
                        className="rounded-sm"
                    />
                    <div className="flex flex-col gap-1.5">
                        <Skeleton
                            variant="text"
                            width={100}
                            height={11}
                        />
                        <Skeleton
                            variant="text"
                            width={100}
                            height={11}
                        />
                    </div>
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
                            قراردادها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست قراردادهای ثبت‌شده.
                        </p>
                    </div>
                    <span className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm font-medium text-blue-500 shadow-sm">
                        + قرارداد جدید
                    </span>
                </div>

                {/* سرچ + خروجی اکسل — skeleton */}
                <div className="flex justify-between items-center gap-3">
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

                {/* لیست قراردادها — skeleton */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <ContractCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
