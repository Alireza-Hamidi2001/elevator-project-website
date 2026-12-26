// app/dashboard/receipts/skeleton/ReceiptListSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function ReceiptCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            {/* هدر — همان گرید و پدینگ ReceiptCard */}
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار رنگی */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون وصولی ۴۸×۴۸ — خاکستری */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-gray-100 sm:h-12 sm:w-12 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* مبلغ + مشتری/قرارداد */}
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={140}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={200}
                        height={12}
                    />
                </div>

                {/* روش + تاریخ */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="rect"
                        width={80}
                        height={24}
                        className="rounded-sm"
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

function PaginationSkeleton() {
    return (
        <nav className="flex items-center justify-between gap-3 pt-2">
            <Skeleton
                variant="rect"
                width={100}
                height={36}
                className="rounded-sm"
            />
            <Skeleton
                variant="text"
                width={100}
                height={12}
            />
            <Skeleton
                variant="rect"
                width={100}
                height={36}
                className="rounded-sm"
            />
        </nav>
    );
}

export default function ReceiptListSkeleton({ rows = 10 }) {
    return (
        <div className="space-y-3 sm:space-y-4">
            {/* شمارنده */}
            <Skeleton
                variant="rect"
                width={140}
                height={28}
                className="rounded-full"
            />

            {/* کارت‌ها */}
            {Array.from({ length: rows }).map((_, i) => (
                <ReceiptCardSkeleton key={i} />
            ))}

            {/* پجینیشن */}
            <PaginationSkeleton />
        </div>
    );
}
