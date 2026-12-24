// app/dashboard/user/review/new/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { FaStar } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";
import { TiWarningOutline } from "react-icons/ti";

export default function Loading() {
    return (
        <div className="p-6 text-night-700 dark:text-cream-50 min-h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm rounded-xl">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر: متن واقعی */}
                <div className="mb-6">
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ثبت نظر{" "}
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        نظر یا تجربه‌ی خود را با ما به اشتراک بگذارید. نظر شما
                        پس از تایید مدیریت در سایت نمایش داده می‌شود.
                    </p>
                </div>
            </div>

            {/* فرم: همان کانتینر و پدینگ */}
            <div className="flex flex-col gap-4 bg-amber-800/5 dark:bg-night-800 p-6 rounded-sm border border-amber-800/30 dark:border-night-700">
                {/* امتیاز */}
                <div className="flex flex-col gap-1">
                    <label className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50">
                        <FaStar />
                        امتیاز شما (اختیاری)
                    </label>

                    {/* باکس ستاره‌ها */}
                    <div className="flex items-center justify-between gap-3 bg-transparent rounded-md px-3 py-2">
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                    key={star}
                                    className="h-6 w-6 text-night-700/10 dark:text-cream-50/10"
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* متن نظر */}
                <div className="flex flex-col gap-1">
                    <label className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50">
                        <LuMessageSquareText />
                        متن نظر
                    </label>

                    {/* textarea با rows=5 */}
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={132}
                        className="rounded-md"
                    />

                    {/* شمارنده: متن‌های واقعی */}
                    <div className="flex justify-between text-xs text-night-700/50 dark:text-cream-50/50">
                        <span className="flex items-center gap-1">
                            &bull; حداقل ۱۰ کاراکتر
                        </span>
                        <span dir="ltr">۰ / ۲۰۰۰</span>
                    </div>
                </div>

                {/* دکمه ثبت + یادآوری */}
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                    <Skeleton
                        variant="rect"
                        width={110}
                        height={40}
                        className="rounded-lg"
                    />

                    <p className="flex items-center gap-1.5 text-xs text-amber-500">
                        <TiWarningOutline className="shrink-0 text-xl text-amber-500" />
                        نظر شما پس از تایید توسط مدیریت نمایش داده می‌شود.
                    </p>
                </div>
            </div>
        </div>
    );
}
