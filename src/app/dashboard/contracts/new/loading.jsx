// app/dashboard/contracts/new/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai } from "@/app/_fonts/fonts";

/* ─── Field skeleton (label + control + error space) ─── */
function FieldSkeleton({
    labelWidth = 80,
    controlHeight = 44,
    isTextarea = false,
}) {
    return (
        <div className="flex min-h-11 min-w-0 flex-col gap-1.5 ">
            {/* label */}
            <Skeleton
                variant="text"
                width={labelWidth}
                height={13}
            />
            {/* control */}
            <Skeleton
                variant="rect"
                width="100%"
                height={isTextarea ? 96 : controlHeight}
                className="rounded-sm"
            />
            {/* error space (min-h-11 روی Field) */}
            <div className="min-h-[18px]" />
        </div>
    );
}

/* ─── Section skeleton (card + numbered header) ─── */
function SectionSkeleton({ step, titleWidth = 100, children }) {
    return (
        <section className="rounded-lg border border-night-700/10 bg-white p-4 shadow-md shadow-black/20 dark:shadow-white/20 dark:border-cream-50/10 dark:bg-night-900 sm:p-6">
            <header className="mb-5 flex items-start gap-3">
                {/* شماره‌ی مرحله */}
                <Skeleton
                    variant="circle"
                    width={32}
                    height={32}
                    className="shrink-0"
                />
                <div className="min-w-0 space-y-1.5">
                    {/* عنوان */}
                    <Skeleton
                        variant="text"
                        width={titleWidth}
                        height={16}
                    />
                    {/* توضیح */}
                    <Skeleton
                        variant="text"
                        width={titleWidth + 60}
                        height={12}
                    />
                </div>
            </header>
            {children}
        </section>
    );
}

/* ─── Equipment fieldset skeleton ─── */
function EquipmentFieldsetSkeleton() {
    return (
        <fieldset className="min-w-0 rounded-sm border border-night-700/10 bg-cream-50/60 p-3 dark:border-cream-50/10 dark:bg-night-800/40 sm:p-4">
            {/* legend */}
            <div className="mb-3 flex items-center gap-2 px-1">
                <Skeleton
                    variant="rect"
                    width={80}
                    height={22}
                    className="rounded-md"
                />
            </div>

            <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-6">
                {/* نوع دستگاه — col-span-2 sm:col-span-4 */}
                <div className="col-span-2 flex min-h-11 flex-col gap-1.5 sm:col-span-4">
                    <Skeleton
                        variant="text"
                        width={80}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* تعداد — sm:col-span-2 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-2">
                    <Skeleton
                        variant="text"
                        width={40}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* تعداد توقف — sm:col-span-2 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-2">
                    <Skeleton
                        variant="text"
                        width={70}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* کاربری — sm:col-span-2 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-2">
                    <Skeleton
                        variant="text"
                        width={50}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* نوع درب — sm:col-span-2 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-2">
                    <Skeleton
                        variant="text"
                        width={60}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* ظرفیت نفر — sm:col-span-3 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-3">
                    <Skeleton
                        variant="text"
                        width={80}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>

                {/* ظرفیت کیلوگرم — sm:col-span-3 */}
                <div className="flex min-h-11 flex-col gap-1.5 sm:col-span-3">
                    <Skeleton
                        variant="text"
                        width={100}
                        height={13}
                    />
                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={44}
                        className="rounded-sm"
                    />
                    <div className="min-h-[18px]" />
                </div>
            </div>
        </fieldset>
    );
}

/* ─── Loading ─── */
export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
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
                <div className="mx-auto my-4 flex max-w-3xl flex-col gap-4 px-3 sm:my-8 sm:gap-6 sm:px-0">
                    <div className="flex flex-col gap-6">
                        {/* ۱. مشتری */}
                        <SectionSkeleton
                            step={1}
                            titleWidth={60}
                        >
                            <FieldSkeleton
                                labelWidth={50}
                                controlHeight={56}
                            />
                        </SectionSkeleton>

                        {/* ۲. مدت قرارداد — ۳ فیلد */}
                        <SectionSkeleton
                            step={2}
                            titleWidth={90}
                        >
                            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
                                <FieldSkeleton labelWidth={70} />
                                <FieldSkeleton labelWidth={70} />
                                <FieldSkeleton labelWidth={80} />
                            </div>
                        </SectionSkeleton>

                        {/* ۳. سطح خدمات — ۴ دکمه h-10 */}
                        <SectionSkeleton
                            step={3}
                            titleWidth={80}
                        >
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <Skeleton
                                        key={i}
                                        variant="rect"
                                        width="100%"
                                        height={40}
                                        className="rounded-sm"
                                    />
                                ))}
                            </div>
                        </SectionSkeleton>

                        {/* ۴. آدرس — textarea */}
                        <SectionSkeleton
                            step={4}
                            titleWidth={50}
                        >
                            <FieldSkeleton
                                labelWidth={90}
                                isTextarea
                            />
                        </SectionSkeleton>

                        {/* ۵. تجهیزات */}
                        <SectionSkeleton
                            step={5}
                            titleWidth={70}
                        >
                            <div className="flex flex-col gap-4">
                                <EquipmentFieldsetSkeleton />
                                {/* دکمه افزودن تجهیز — h-12 */}
                                <Skeleton
                                    variant="rect"
                                    width="100%"
                                    height={48}
                                    className="rounded-sm"
                                />
                            </div>
                        </SectionSkeleton>

                        {/* ۶. مبالغ */}
                        <SectionSkeleton
                            step={6}
                            titleWidth={50}
                        >
                            <div className="flex flex-col gap-4">
                                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                                    <FieldSkeleton labelWidth={70} />
                                    <FieldSkeleton labelWidth={50} />
                                </div>
                                {/* مبلغ کل — output h-~52 */}
                                <div className="flex flex-col gap-1.5">
                                    <Skeleton
                                        variant="text"
                                        width={120}
                                        height={13}
                                    />
                                    <Skeleton
                                        variant="rect"
                                        width="100%"
                                        height={52}
                                        className="rounded-sm"
                                    />
                                </div>
                            </div>
                        </SectionSkeleton>
                    </div>

                    {/* نوار عملیات چسبان */}
                    <div className="sticky bottom-0 z-40 -mx-3 border-t border-night-700/10 bg-white/85 px-3 py-3 backdrop-blur-md dark:border-cream-50/10 dark:bg-night-900/85 sm:mx-0 sm:rounded-lg sm:border sm:px-5 sm:shadow-lg">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <Skeleton
                                    variant="text"
                                    width={50}
                                    height={11}
                                />
                                <Skeleton
                                    variant="text"
                                    width={120}
                                    height={16}
                                />
                            </div>
                            <Skeleton
                                variant="rect"
                                width={140}
                                height={48}
                                className="rounded-sm"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
