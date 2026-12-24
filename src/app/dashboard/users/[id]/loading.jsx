// app/dashboard/users/[id]/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { FaArrowRight } from "react-icons/fa";

// ─── UserInfo skeleton ──────────────────────────────────────────
function InfoRowSkeleton() {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800">
            <Skeleton
                variant="circle"
                width={16}
                height={16}
                className="mt-0.5 shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton
                    variant="text"
                    width={70}
                    height={11}
                />
                <Skeleton
                    variant="text"
                    width={120}
                    height={14}
                />
            </div>
        </div>
    );
}

function UserInfoSkeleton() {
    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <div className="flex flex-wrap items-center gap-4">
                <Skeleton
                    variant="circle"
                    width={64}
                    height={64}
                    className="shrink-0"
                />
                <div className="min-w-0 space-y-2">
                    <Skeleton
                        variant="text"
                        width={180}
                        height={20}
                    />
                    <div className="flex items-center gap-2">
                        <Skeleton
                            variant="rect"
                            width={90}
                            height={22}
                            className="rounded-full"
                        />
                        <Skeleton
                            variant="rect"
                            width={60}
                            height={22}
                            className="rounded-full"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <InfoRowSkeleton key={i} />
                ))}
            </div>
        </section>
    );
}

// ─── UserFinancialSummary skeleton ──────────────────────────────
function StatCardSkeleton() {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-cream-300 bg-cream-50 p-4 dark:border-night-700 dark:bg-night-800">
            <Skeleton
                variant="rect"
                width={40}
                height={40}
                className="rounded-lg shrink-0"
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

function UserFinancialSummarySkeleton() {
    return (
        <section className="space-y-4 rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <div className="flex items-center gap-2">
                <Skeleton
                    variant="circle"
                    width={18}
                    height={18}
                />
                <Skeleton
                    variant="text"
                    width={100}
                    height={18}
                />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <StatCardSkeleton key={i} />
                ))}
            </div>
        </section>
    );
}

// ─── UserContracts skeleton ─────────────────────────────────────
function ContractAccordionSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون قرارداد ۴۸×۴۸ */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-gray-100 sm:h-12 sm:w-12 dark:border-night-700 dark:bg-night-700">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* شماره قرارداد + تاریخ */}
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

                {/* پیل وضعیت + تاریخ ثبت */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="rect"
                        width={70}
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

function UserContractsSkeleton() {
    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <div className="mb-4 flex items-center gap-2">
                <Skeleton
                    variant="circle"
                    width={18}
                    height={18}
                />
                <Skeleton
                    variant="text"
                    width={140}
                    height={18}
                />
            </div>

            <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <ContractAccordionSkeleton key={i} />
                ))}
            </div>
        </section>
    );
}

// ─── Loading ────────────────────────────────────────────────────
export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            جزئیات کاربر
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            اطلاعات، قراردادها، پیش‌فاکتورها و وضعیت مالی کاربر.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-sm border border-night-700/10 bg-night-700/5 px-3 py-1.5 text-sm text-night-700 dark:border-cream-50/10 dark:bg-cream-50/5 dark:text-cream-50">
                        <FaArrowRight className="h-3 w-3" />
                        بازگشت
                    </span>
                </div>
                <UserInfoSkeleton />
                <UserFinancialSummarySkeleton />
                <UserContractsSkeleton />
            </div>
        </div>
    );
}
