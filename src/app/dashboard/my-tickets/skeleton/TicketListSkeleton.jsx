// app/dashboard/user/myTickets/skeleton/TicketListSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function TicketCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            {/* خلاصه‌ی details — همان گرید و پدینگ */}
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون پیام ۴۸×۴۸ — خاکستری */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-gray-100 sm:h-12 sm:w-12 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* عنوان تیکت + تعداد پیام */}
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={180}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={70}
                        height={12}
                    />
                </div>

                {/* پیل وضعیت + تاریخ/ساعت */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="rect"
                        width={70}
                        height={24}
                        className="rounded-full"
                    />
                    <div className="flex flex-col gap-1.5">
                        <Skeleton
                            variant="text"
                            width={90}
                            height={11}
                        />
                        <Skeleton
                            variant="text"
                            width={60}
                            height={11}
                        />
                    </div>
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
        <div className="flex items-center justify-center gap-2">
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

export default function TicketListSkeleton({ rows = 5 }) {
    return (
        <div className="space-y-3 sm:space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <TicketCardSkeleton key={i} />
            ))}
            <PaginationSkeleton />
        </div>
    );
}
