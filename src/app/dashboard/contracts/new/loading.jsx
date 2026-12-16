// app/dashboard/contracts/new/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

const sectionClass =
    "flex flex-col gap-4 rounded-lg border border-night-700/10 dark:border-cream-50/10 p-4";

// ارتفاع دقیق inputClass = h-[50px] + FieldError min-h-[18px]
function FieldSkeleton({ labelWidth = 90, isTextarea = false }) {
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
                height={isTextarea ? 96 : 50}
                className="rounded-md"
            />
            {/* FieldError min-h-[18px] */}
            <div className="min-h-[18px] mt-0.5" />
        </div>
    );
}

function SectionSkeleton({
    titleWidth = 80,
    fields = 2,
    gridCols = "sm:grid-cols-2",
    isTextarea = false,
}) {
    return (
        <div className={sectionClass}>
            <Skeleton
                variant="text"
                width={titleWidth}
                height={14}
            />
            <div className={`grid grid-cols-1 ${gridCols} gap-4 items-start`}>
                {Array.from({ length: fields }).map((_, i) => (
                    <FieldSkeleton
                        key={i}
                        isTextarea={isTextarea}
                    />
                ))}
            </div>
        </div>
    );
}

function EquipmentCardSkeleton() {
    return (
        <div className={sectionClass}>
            <Skeleton
                variant="text"
                width={80}
                height={14}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-start">
                {/* نوع دستگاه — col-span-2 */}
                <div className="col-span-2 flex flex-col gap-2">
                    <Skeleton
                        variant="text"
                        width={80}
                        height={14}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={50}
                        className="rounded-md"
                    />
                    <div className="min-h-[18px] mt-0.5" />
                </div>

                {/* ۶ فیلد دیگر */}
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex flex-col gap-2"
                    >
                        <Skeleton
                            variant="text"
                            width={70}
                            height={14}
                        />
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={50}
                            className="rounded-md"
                        />
                        <div className="min-h-[18px] mt-0.5" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                {/* هدر — دقیقاً مثل page.js */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        ایجاد قرارداد جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        اطلاعات قرارداد و تجهیزات را وارد کنید.
                    </p>
                </div>

                {/* فرم — دقیقاً با همان کلاس‌های فرم واقعی */}
                <div className="flex flex-col gap-5 max-w-3xl mx-auto my-6 px-3 sm:px-0">
                    {/* انتخاب کاربر */}
                    <div className="flex flex-col gap-2">
                        <Skeleton
                            variant="text"
                            width={60}
                            height={16}
                        />
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={50}
                            className="rounded-md"
                        />
                        <div className="min-h-[18px] mt-0.5" />
                    </div>

                    {/* مدت قرارداد — ۳ فیلد در گرید ۳تایی */}
                    <SectionSkeleton
                        titleWidth={90}
                        fields={3}
                        gridCols="sm:grid-cols-3"
                    />

                    {/* سطح خدمات — ۴ دکمه */}
                    <div className="flex flex-col gap-2">
                        <Skeleton
                            variant="text"
                            width={90}
                            height={16}
                        />
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton
                                    key={i}
                                    variant="rect"
                                    width="100%"
                                    height={44}
                                    className="rounded-md"
                                />
                            ))}
                        </div>
                        <div className="min-h-[18px] mt-0.5" />
                    </div>

                    {/* آدرس — textarea */}
                    <SectionSkeleton
                        titleWidth={50}
                        fields={1}
                        gridCols="sm:grid-cols-1"
                        isTextarea
                    />

                    {/* تجهیزات — کارت دستگاه */}
                    <div className="flex flex-col gap-3">
                        <Skeleton
                            variant="text"
                            width={70}
                            height={16}
                        />
                        <EquipmentCardSkeleton />
                        {/* دکمه افزودن تجهیز */}
                        <Skeleton
                            variant="rect"
                            width="100%"
                            height={44}
                            className="rounded-md"
                        />
                    </div>

                    {/* مبالغ — ۲ فیلد + مبلغ کل */}
                    <div className={sectionClass}>
                        <Skeleton
                            variant="text"
                            width={50}
                            height={14}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                            {Array.from({ length: 2 }).map((_, i) => (
                                <FieldSkeleton
                                    key={i}
                                    labelWidth={100}
                                />
                            ))}
                        </div>
                        {/* مبلغ کل */}
                        <div className="flex flex-col gap-2">
                            <Skeleton
                                variant="text"
                                width={130}
                                height={16}
                            />
                            <Skeleton
                                variant="rect"
                                width="100%"
                                height={52}
                                className="rounded-lg"
                            />
                            <div className="min-h-[18px] mt-0.5" />
                        </div>
                    </div>

                    {/* دکمه ثبت */}
                    <Skeleton
                        variant="rect"
                        width={120}
                        height={40}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
