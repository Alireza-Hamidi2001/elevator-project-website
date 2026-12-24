// app/dashboard/admin/ticketInbox/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

const STATUSES = [
    { label: "همه وضعیت‌ها", width: 100 },
    { label: "باز", width: 60 },
    { label: "بسته‌شده", width: 80 },
];

const CATEGORIES = [
    { label: "همه موضوعات", width: 100 },
    { label: "فنی و خرابی", width: 100 },
    { label: "مالی و صورتحساب", width: 120 },
    { label: "سرویس دوره ای", width: 110 },
    { label: "تمدید", width: 70 },
];

function TicketItemSkeleton() {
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
                        width={100}
                        height={12}
                    />
                </div>

                <div className="flex items-center gap-4">
                    <Skeleton
                        variant="rect"
                        width={70}
                        height={22}
                        className="rounded-full"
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
                        صندوق دریافت
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        تیکت‌های دریافتی از کاربران. با پاسخ دادن، تیکت به صورت
                        خودکار بسته می‌شود.
                    </p>
                </div>

                {/* فیلترها: متن‌ها واقعی */}
                <div className="flex flex-col gap-4 mb-6">
                    <div className="grid grid-cols-[auto_1fr_1fr_1fr] sm:grid-cols-[auto_1fr_1fr_1fr_1fr_1fr_1fr] items-center gap-2">
                        <span className="text-sm col-span-6 sm:col-auto font-medium text-night-700 dark:text-cream-50 ml-1">
                            وضعیت:
                        </span>
                        {STATUSES.map((s) => (
                            <div
                                key={s.label}
                                style={{ minWidth: s.width }}
                                className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-amber-800/20 dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700/40 dark:text-cream-50/40 text-center"
                            >
                                {s.label}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-[auto_1fr_1fr_1fr_1fr_1fr] items-center gap-2">
                        <span className="text-sm col-span-3 sm:col-auto font-medium text-night-700 dark:text-cream-50 ml-1">
                            موضوع:
                        </span>
                        {CATEGORIES.map((c) => (
                            <div
                                key={c.label}
                                style={{ minWidth: c.width }}
                                className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-amber-800/20 dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700/40 dark:text-cream-50/40 text-center"
                            >
                                {c.label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* لیست تیکت‌ها (۵ آیتم) */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <TicketItemSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
