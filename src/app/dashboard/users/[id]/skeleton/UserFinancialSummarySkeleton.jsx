// app/dashboard/users/[id]/UserFinancialSummarySkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function StatCardSkeleton() {
    return (
        <div className="flex items-center gap-3 rounded-md border border-cream-300 bg-cream-50/70 p-3.5 dark:border-night-700 dark:bg-night-900/40 sm:p-4">
            <Skeleton
                variant="rect"
                width={40}
                height={40}
                className="shrink-0 rounded-md"
            />
            <div className="min-w-0 flex-1 space-y-2">
                <Skeleton
                    variant="text"
                    width={80}
                    height={11}
                />
                <Skeleton
                    variant="text"
                    width={120}
                    height={18}
                />
            </div>
        </div>
    );
}

function SettlementRingSkeleton() {
    return (
        <div className="flex flex-col items-center gap-3">
            {/* حلقه ۱۴۴×۱۴۴ (lg) */}
            <Skeleton
                variant="circle"
                width={144}
                height={144}
                className="sm:hidden"
            />
            <Skeleton
                variant="circle"
                width={160}
                height={160}
                className="hidden sm:block lg:hidden"
            />
            <Skeleton
                variant="circle"
                width={176}
                height={176}
                className="hidden lg:block"
            />

            {/* راهنمای پرداخت‌شده/بدهی */}
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton
                    variant="text"
                    width={140}
                    height={11}
                />
                <Skeleton
                    variant="text"
                    width={140}
                    height={11}
                />
            </div>
        </div>
    );
}

export default function UserFinancialSummarySkeleton() {
    return (
        <section className="rounded-md border border-cream-300 bg-white p-4 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            {/* عنوان */}
            <div className="mb-4 flex items-center gap-2">
                <Skeleton
                    variant="circle"
                    width={16}
                    height={16}
                />
                <Skeleton
                    variant="text"
                    width={100}
                    height={16}
                />
            </div>

            {/* layout: موبایل زیر هم — sm+ دو ستون */}
            <div className="flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-5">
                {/* ستون راست — نمودار */}
                <div className="flex justify-center">
                    <SettlementRingSkeleton />
                </div>

                {/* ستون چپ — سه کارت */}
                <div className="flex flex-col gap-2.5 sm:gap-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <StatCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}
