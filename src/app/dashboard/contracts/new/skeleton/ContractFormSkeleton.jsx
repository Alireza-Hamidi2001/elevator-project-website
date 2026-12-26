// app/dashboard/contracts/new/skeleton/ContractFormSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

const SECTION =
    "rounded-lg border border-night-700/10 bg-white p-4 dark:border-cream-50/10 dark:bg-night-900 sm:p-6";

function SectionSkeleton({ step, titleWidth = 100, children }) {
    return (
        <section className={SECTION}>
            <header className="mb-5 flex items-start gap-3">
                <Skeleton
                    variant="circle"
                    width={32}
                    height={32}
                    className="shrink-0"
                />
                <div className="min-w-0 space-y-1.5">
                    <Skeleton
                        variant="text"
                        width={titleWidth}
                        height={16}
                    />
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

function FieldSkeleton({ labelWidth = 80, controlHeight = 44 }) {
    return (
        <div className="flex min-h-11 min-w-0 flex-col gap-1.5">
            <Skeleton
                variant="text"
                width={labelWidth}
                height={13}
            />
            <Skeleton
                variant="rect"
                width="100%"
                height={controlHeight}
                className="rounded-sm"
            />
            <div className="min-h-[18px]" />
        </div>
    );
}

function EquipmentFieldsetSkeleton() {
    return (
        <fieldset className="min-w-0 rounded-sm border border-night-700/10 bg-cream-50/60 p-3 dark:border-cream-50/10 dark:bg-night-800/40 sm:p-4">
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

                {/* ۶ فیلد دیگر */}
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex min-h-11 flex-col gap-1.5 sm:col-span-2"
                    >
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
                ))}
            </div>
        </fieldset>
    );
}

export default function ContractFormSkeleton() {
    return (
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
                        controlHeight={96}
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
                        {/* مبلغ کل */}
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
            <div className="sticky bottom-0 z-40 -mx-3 border-t border-night-700/10 bg-white/85 px-3 py-3 backdrop-blur-sm dark:border-cream-50/10 dark:bg-night-800/85 sm:mx-0 sm:rounded-lg sm:border sm:px-5">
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
                        height={40}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
