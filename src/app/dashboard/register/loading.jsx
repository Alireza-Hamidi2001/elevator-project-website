// app/dashboard/admin/register/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";
import { IoStarSharp } from "react-icons/io5";

// ارتفاع دقیق ورودی‌ها: px-3 py-2 + text (بدون سایز مشخص) → حدود ۴۲px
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
            {/* لیبل واقعی */}
            <label className="flex items-center gap-1 text-[1rem] font-medium">
                &bull; {label}{" "}
                {required && (
                    <IoStarSharp className="w-2 h-2 text-amber-600 dark:text-amber-500" />
                )}
                {optional && (
                    <span className="text-xs text-amber-600 dark:text-amber-300">
                        (اختیاری)
                    </span>
                )}
            </label>

            {/* ورودی */}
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
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="w-full mx-auto max-w-5xl  animate-[fadeInUp_350ms_ease-out] rounded-lg overflow-hidden text-night-700 dark:text-cream-50">
                {/* هدر: متن واقعی */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ثبت نام
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        برای ساخت حساب کاربری جدید اطلاعات فرم زیر را تکمیل
                        نمایید.
                    </p>
                </div>

                {/* فرم: max-w-2xl mx-auto my-6 gap-4 */}
                <div className="flex flex-col gap-4 max-w-2xl mx-auto my-6">
                    {/* نام و نام خانوادگی */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FieldSkeleton
                            label="نام"
                            required
                        />
                        <FieldSkeleton
                            label="نام خانوادگی"
                            required
                        />
                    </div>

                    {/* جنسیت: دو دکمه ۵۰/۵۰ با px-3 py-2.5 → ~۴۶px */}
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
                    <FieldSkeleton
                        label="کد ملی"
                        required
                    />

                    {/* شماره تلفن */}
                    <FieldSkeleton
                        label="شماره تلفن"
                        required
                    />

                    {/* نقش */}
                    <FieldSkeleton
                        label="نقش"
                        required
                    />

                    {/* شغل / سمت (اختیاری) */}
                    <FieldSkeleton
                        label="شغل یا سمت"
                        optional
                    />

                    {/* ایمیل (اختیاری) */}
                    <FieldSkeleton
                        label="ایمیل"
                        optional
                    />

                    {/* آدرس (textarea) */}
                    <FieldSkeleton
                        label="آدرس"
                        required
                        textarea
                    />

                    {/* تاریخ شروع قرارداد */}
                    <FieldSkeleton
                        label="تاریخ شروع قرارداد"
                        required
                    />

                    {/* تاریخ پایان قرارداد */}
                    <FieldSkeleton
                        label="تاریخ پایان قرارداد"
                        required
                    />

                    {/* رمز عبور */}
                    <FieldSkeleton
                        label="رمز عبور"
                        required
                    />

                    {/* تکرار رمز عبور */}
                    <FieldSkeleton
                        label="تکرار رمز عبور"
                        required
                    />

                    {/* دکمه ثبت: px-4 py-1.5 → ~۳۶px */}
                    <Skeleton
                        variant="rect"
                        width={170}
                        height={36}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
