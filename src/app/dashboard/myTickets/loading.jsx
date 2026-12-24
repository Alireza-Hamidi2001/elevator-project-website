// app/dashboard/user/myTickets/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { FaPlus } from "react-icons/fa";

function TicketItemSkeleton() {
    return (
        <div className="relative overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            {/* خلاصه‌ی details */}
            <div className="relative grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                {/* نوار وضعیت */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                />

                {/* آیکون پیام ۴۸×۴۸ */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100 border border-sky-700/50 text-sky-700/40 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300/40">
                    <Skeleton
                        variant="circle"
                        width={20}
                        height={20}
                    />
                </span>

                {/* عنوان تیکت + تعداد پیام */}
                <div className="min-w-0 space-y-1.5">
                    <Skeleton
                        variant="text"
                        width={150}
                        height={16}
                    />
                    <Skeleton
                        variant="text"
                        width={70}
                        height={12}
                    />
                </div>

                {/* وضعیت + تاریخ/ساعت */}
                <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                    <Skeleton
                        variant="rect"
                        width={60}
                        height={22}
                        className="rounded-full"
                    />
                    <div className="flex flex-col gap-1">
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
                        width={10}
                        height={10}
                    />
                </span>
            </div>
        </div>
    );
}

export default function loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-6xl mx-auto space-y-6  animate-[fadeInUp_350ms_ease-out]">
                {/* هدر: متن واقعی + دکمه‌ی واقعی (لینک استاتیک) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            پیگیری تیکت‌ها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            وضعیت تیکت‌های پشتیبانی و پاسخ‌های مدیران را اینجا
                            ببینید.
                        </p>
                    </div>

                    <span className="group inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-800/20 border border-blue-600 dark:border-blue-300/40 text-blue-700/60 dark:text-blue-300/60 rounded-lg text-sm font-medium whitespace-nowrap">
                        <FaPlus className="h-3 w-3" />
                        ثبت تیکت جدید
                    </span>
                </div>

                {/* لیست تیکت‌ها (۵ آیتم مثل limit) */}
                <div className="space-y-3 sm:space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <TicketItemSkeleton key={i} />
                    ))}
                </div>

                {/* پجینیشن */}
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
            </div>
        </div>
    );
}
