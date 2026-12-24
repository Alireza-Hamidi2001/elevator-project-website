// app/dashboard/user/tickets/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { LuMessageSquareText, FaRegMessage } from "react-icons/fa6";

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            ارتباط با پشتیبانی
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            شرکت درخشان آبادیس آسانبر
                        </p>
                    </div>
                </header>

                {/* فرم — skeleton */}
                <div className="flex flex-col gap-4 rounded-sm border border-amber-800/30 bg-amber-800/5 p-6 dark:border-night-700 dark:bg-night-800">
                    {/* موضوع تیکت (combobox) */}
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                            <span className="text-sm text-night-700/40 dark:text-cream-50/40">
                                <LuMessageSquareText />
                            </span>
                            <Skeleton
                                variant="text"
                                width={90}
                                height={14}
                            />
                        </div>
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={44}
                            className="rounded-md"
                        />
                    </div>

                    {/* متن پیام (textarea rows={5}) */}
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                            <span className="text-sm text-night-700/40 dark:text-cream-50/40">
                                <FaRegMessage />
                            </span>
                            <Skeleton
                                variant="text"
                                width={70}
                                height={14}
                            />
                        </div>
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={128}
                            className="rounded-md"
                        />
                    </div>

                    {/* دکمه ثبت */}
                    <Skeleton
                        variant="rect"
                        width={120}
                        height={40}
                        className="rounded-lg"
                    />
                </div>
            </div>
        </div>
    );
}
