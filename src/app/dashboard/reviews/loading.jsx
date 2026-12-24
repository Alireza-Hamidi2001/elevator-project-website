// app/dashboard/admin/reviews/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

const STATUSES = [
    { label: "در انتظار بررسی", width: 110 },
    { label: "تایید شده", width: 80 },
    { label: "رد شده", width: 70 },
    { label: "همه نظرات", width: 90 },
];

function ReviewItemSkeleton() {
    return (
        <div className="relative overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-800">
            <span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
            />

            <div className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
                <Skeleton
                    variant="circle"
                    width={48}
                    height={48}
                    className="shrink-0"
                />

                <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton
                        variant="text"
                        width={130}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={110}
                        height={12}
                    />
                </div>

                <div className="flex items-center gap-4">
                    <Skeleton
                        variant="rect"
                        width={70}
                        height={22}
                        className="rounded-sm"
                    />
                    <div className="hidden flex-col gap-1.5 sm:flex">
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
            </div>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر: متن واقعی */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        بررسی نظرات
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        نظرات ثبت‌شده توسط کاربران را بررسی، تایید یا رد کنید.
                    </p>
                </div>

                {/* فیلتر: متن دکمه‌ها واقعی، حالت فعال خنثی */}
                <div className="flex flex-wrap items-center gap-2 mb-6">
                    {STATUSES.map((s) => (
                        <div
                            key={s.label}
                            style={{ minWidth: s.width }}
                            className="px-4 py-2 rounded-lg text-sm font-medium border border-amber-800/20 dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700/40 dark:text-cream-50/40 text-center"
                        >
                            {s.label}
                        </div>
                    ))}
                </div>

                {/* لیست نظرات */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <ReviewItemSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
