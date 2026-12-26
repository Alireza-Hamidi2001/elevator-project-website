// app/dashboard/users/[id]/UserContractsSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function ContractAccordionSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            <div className="relative flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3.5 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-1 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون قرارداد ۴۰×۴۰ */}
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-gray-300 bg-gray-100 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={18}
                        height={18}
                    />
                </span>

                {/* شماره قرارداد + تاریخ */}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Skeleton
                        variant="text"
                        width={150}
                        height={15}
                    />
                    <Skeleton
                        variant="text"
                        width={180}
                        height={11}
                    />
                </div>

                {/* پیل وضعیت + تاریخ + منو */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <Skeleton
                        variant="rect"
                        width={70}
                        height={22}
                        className="rounded-full"
                    />
                    <Skeleton
                        variant="text"
                        width={100}
                        height={11}
                        className="hidden lg:block"
                    />
                    <Skeleton
                        variant="circle"
                        width={28}
                        height={28}
                    />
                </div>
            </div>
        </div>
    );
}

export default function UserContractsSkeleton() {
    return (
        <section className="rounded-md border border-cream-300 bg-white p-3 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            {/* عنوان + شمارنده */}
            <div className="mb-3 flex items-center gap-2 sm:mb-4">
                <Skeleton
                    variant="circle"
                    width={16}
                    height={16}
                />
                <Skeleton
                    variant="text"
                    width={80}
                    height={16}
                />
                <Skeleton
                    variant="rect"
                    width={28}
                    height={18}
                    className="rounded-full"
                />
            </div>

            {/* ۳ آکاردئون */}
            <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <ContractAccordionSkeleton key={i} />
                ))}
            </div>
        </section>
    );
}
