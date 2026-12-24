// app/dashboard/proforma/new/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

const sectionClass =
    "flex flex-col gap-4 rounded-lg border border-night-700/10 dark:border-cream-50/10 p-4";

function FieldSkeleton({ labelWidth = 90 }) {
    return (
        <div className="flex flex-col gap-2">
            <Skeleton
                variant="text"
                width={labelWidth}
                height={14}
            />
            <Skeleton
                variant="rect"
                width="100%"
                height={50}
                className="rounded-md"
            />
        </div>
    );
}

function ItemRowSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-3 rounded-lg border border-night-700/10 bg-cream-50 p-3 sm:grid-cols-12 dark:border-cream-50/10 dark:bg-night-900">
            {/* نوع */}
            <div className="sm:col-span-3">
                <Skeleton
                    variant="text"
                    width={50}
                    height={12}
                    className="mb-1"
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={50}
                    className="rounded-md"
                />
            </div>

            {/* عنوان */}
            <div className="sm:col-span-5">
                <Skeleton
                    variant="text"
                    width={40}
                    height={12}
                    className="mb-1"
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={50}
                    className="rounded-md"
                />
            </div>

            {/* مبلغ */}
            <div className="sm:col-span-3">
                <Skeleton
                    variant="text"
                    width={80}
                    height={12}
                    className="mb-1"
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={50}
                    className="rounded-md"
                />
            </div>

            {/* دکمه حذف */}
            <div className="flex items-end sm:col-span-1">
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={50}
                    className="rounded-md"
                />
            </div>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        ایجاد پیش‌فاکتور جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        پیش‌فاکتور باید به یک قرارداد موجود متصل باشد.
                    </p>
                </div>

                {/* فرم — skeleton */}
                <div className="flex flex-col gap-5 max-w-3xl mx-auto my-6 px-3 sm:px-0">
                    {/* انتخاب قرارداد */}
                    <div className="flex flex-col gap-2">
                        <Skeleton
                            variant="text"
                            width={70}
                            height={14}
                        />
                        {/* کادر اطلاع‌رسانی */}
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={44}
                            className="rounded-md"
                        />
                        {/* سلکت قرارداد */}
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={50}
                            className="rounded-md"
                        />
                    </div>

                    {/* عنوان پیش‌فاکتور */}
                    <FieldSkeleton labelWidth={120} />

                    {/* آیتم‌ها */}
                    <div className={sectionClass}>
                        <div className="flex items-center justify-between">
                            <Skeleton
                                variant="text"
                                width={120}
                                height={14}
                            />
                            <Skeleton
                                variant="text"
                                width={50}
                                height={12}
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <ItemRowSkeleton />
                            <ItemRowSkeleton />
                        </div>

                        {/* دکمه افزودن سطر */}
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={44}
                            className="rounded-md"
                        />
                    </div>

                    {/* جمع کل */}
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={52}
                        className="rounded-lg"
                    />

                    {/* دکمه ثبت */}
                    <Skeleton
                        variant="rect"
                        width={140}
                        height={40}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
