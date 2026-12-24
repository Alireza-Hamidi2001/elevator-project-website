// app/dashboard/user/invoices/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai, estedad } from "@/app/_fonts/fonts";

function InvoiceCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            {/* هدر — همان گرید و پدینگ UserInvoicesList */}
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار رنگی */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون فاکتور ۴۸×۴۸ — خاکستری */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-gray-100 sm:h-12 sm:w-12 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* تاریخ + ساعت (دو خط) */}
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={100}
                        height={14}
                    />
                    <Skeleton
                        variant="text"
                        width={70}
                        height={14}
                    />
                </div>

                {/* مبلغ + دکمه پرینت */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="text"
                        width={120}
                        height={20}
                    />
                    <Skeleton
                        variant="rect"
                        width={80}
                        height={32}
                        className="rounded-sm"
                    />
                </div>

                {/* فلش شورون */}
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

function PaginationSkeleton() {
    return (
        <div className="mt-6 flex items-center justify-center gap-2">
            <Skeleton
                variant="rect"
                width={60}
                height={36}
                className="rounded-sm"
            />
            <div className="flex gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton
                        key={i}
                        variant="rect"
                        width={36}
                        height={36}
                        className="rounded-sm"
                    />
                ))}
            </div>
            <Skeleton
                variant="rect"
                width={60}
                height={36}
                className="rounded-sm"
            />
        </div>
    );
}

export default function Loading() {
    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="max-w-5xl mx-auto space-y-6  animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <header className="mb-6">
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        فاکتورهای من
                    </h1>
                    <p
                        className={`${estedad.className} mt-1 text-sm text-night-700/60 dark:text-cream-50/60`}
                    >
                        لیست فاکتورهای صادر شده برای شما
                    </p>
                </header>

                {/* لیست فاکتورها — skeleton (۵ کارت، مطابق ITEMS_PER_PAGE) */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <InvoiceCardSkeleton key={i} />
                    ))}
                </div>

                {/* پجینیشن — skeleton */}
                <PaginationSkeleton />

                {/* فوتر — واقعی (متن ثابت است) */}
                <footer className="mt-10 pt-5 border-t border-night-700/10 dark:border-cream-50/10 text-sm text-night-700/60 dark:text-cream-50/50">
                    <p className={`${estedad.className}`}>
                        در صورت وجود هرگونه مغایرت در فاکتورها، با{" "}
                        <strong className="font-bold text-night-900 dark:text-cream-50">
                            پشتیبانی
                        </strong>{" "}
                        در تماس باشید.
                    </p>
                </footer>
            </div>
        </div>
    );
}
