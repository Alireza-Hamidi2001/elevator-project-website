// app/dashboard/admin/register/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

function FieldSkeleton({ labelWidth = 80, controlHeight = 40 }) {
    return (
        <div className="flex flex-col gap-2">
            <Skeleton
                variant="text"
                width={labelWidth}
                height={16}
            />
            <Skeleton
                variant="rect"
                width="100%"
                height={controlHeight}
                className="rounded-md"
            />
        </div>
    );
}

export default function Loading() {
    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="w-full mx-auto max-w-5xl rounded-lg overflow-hidden text-night-700 dark:text-cream-50">
                <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                    {/* هدر — دقیقاً مثل page.js */}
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

                    {/* فرم — skeleton */}
                    <div className="mx-auto my-6 flex max-w-2xl flex-col gap-4">
                        {/* نام + نام خانوادگی */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FieldSkeleton labelWidth={50} />
                            <FieldSkeleton labelWidth={90} />
                        </div>

                        {/* جنسیت (GenderSelect) */}
                        <FieldSkeleton
                            labelWidth={60}
                            controlHeight={44}
                        />

                        {/* کد ملی + شماره تلفن */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FieldSkeleton labelWidth={60} />
                            <FieldSkeleton labelWidth={80} />
                        </div>

                        {/* نقش (CustomSelect) */}
                        <FieldSkeleton
                            labelWidth={50}
                            controlHeight={44}
                        />

                        {/* شغل + ایمیل */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FieldSkeleton labelWidth={80} />
                            <FieldSkeleton labelWidth={60} />
                        </div>

                        {/* رمز + تأیید رمز (PasswordInputWithConfirm) */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FieldSkeleton
                                labelWidth={70}
                                controlHeight={44}
                            />
                            <FieldSkeleton
                                labelWidth={90}
                                controlHeight={44}
                            />
                        </div>

                        {/* دکمه ثبت */}
                        <Skeleton
                            variant="rect"
                            width={140}
                            height={36}
                            className="rounded-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
