// app/dashboard/edit/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { IoStarSharp } from "react-icons/io5";

// ارتفاع ورودی‌های متنی: px-3 py-2 + text-[0.9rem] → حدود ۴۲px
const INPUT_H = 42;

function FieldSkeleton({
    label,
    inputHeight = INPUT_H,
    textarea = false,
    required = false,
    optional = false,
    disabled = false,
}) {
    return (
        <div className="flex flex-col gap-2">
            {/* لیبل واقعی با همان استایل */}
            <label className="flex items-center gap-1 text-sm font-medium">
                &bull; {label}{" "}
                {required && (
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                )}
                {optional && (
                    <span className="text-xs opacity-60">(اختیاری)</span>
                )}
                {disabled && (
                    <span className="text-xs opacity-60">(غیرقابل تغییر)</span>
                )}
            </label>

            <Skeleton
                variant="rect"
                width="100%"
                height={textarea ? 84 : inputHeight}
                className={`rounded-md ${disabled ? "opacity-40" : ""}`}
            />
        </div>
    );
}

export default function Loading() {
    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 min-h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="w-full mx-auto max-w-5xl animate-[fadeInUp_350ms_ease-out] rounded-lg overflow-hidden text-night-700 dark:text-cream-50">
                {/* هدر: متن واقعی */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}>
                        ویرایش
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        اطلاعات کاربری خود را بروز کنید
                    </p>
                </div>

                {/* فرم: gap-6 max-w-2xl mx-auto */}
                <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                    {/* آواتار: w-24 h-24 + متن راهنما */}
                    <div className="flex flex-col items-center my-4 gap-3">
                        <div className="relative">
                            <Skeleton variant="circle" width={96} height={96} />
                        </div>
                        <Skeleton variant="text" width={160} height={12} />
                    </div>

                    {/* نام و نام خانوادگی: grid-cols-2 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FieldSkeleton label="نام" />
                        <FieldSkeleton label="نام خانوادگی" />
                    </div>

                    {/* جنسیت: دو دکمه ۵۰/۵۰ با px-3 py-2.5 → ۴۶px */}
                    <div className="flex flex-col gap-2">
                        <span className="flex items-center gap-1 text-sm font-medium">
                            &bull; جنسیت{" "}
                            <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                            <Skeleton
                                variant="rect"
                                width="100%"
                                height={46}
                                className="rounded-md"
                            />
                            <Skeleton
                                variant="rect"
                                width="100%"
                                height={46}
                                className="rounded-md"
                            />
                        </div>
                    </div>

                    {/* کد ملی */}
                    <FieldSkeleton label="کد ملی" />

                    {/* شماره تلفن (غیرفعال) */}
                    <FieldSkeleton label="شماره تلفن" disabled />

                    {/* شغل یا سمت (اختیاری) */}
                    <FieldSkeleton label="شغل یا سمت" optional />

                    {/* ایمیل (اختیاری) */}
                    <FieldSkeleton label="ایمیل" optional />

                    {/* آدرس (textarea rows=3) */}
                    <FieldSkeleton label="آدرس" optional textarea />

                    {/* دکمه ذخیره: px-4 py-1.5 → ۳۶px */}
                    <Skeleton
                        variant="rect"
                        width={150}
                        height={36}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
