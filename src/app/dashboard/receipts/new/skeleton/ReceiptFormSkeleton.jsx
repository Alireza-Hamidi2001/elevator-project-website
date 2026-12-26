// app/dashboard/receipts/new/skeleton/ReceiptFormSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

const LINE = "border-night-700/10 dark:border-cream-50/10";

function SectionSkeleton({ step, titleWidth = 80, children }) {
    return (
        <section
            className={`min-w-0 rounded-sm border bg-white p-4 shadow-sm dark:bg-night-800 sm:p-6 ${LINE}`}
        >
            <div className="mb-5 flex items-center gap-3">
                <Skeleton
                    variant="circle"
                    width={32}
                    height={32}
                    className="shrink-0"
                />
                <Skeleton
                    variant="text"
                    width={titleWidth}
                    height={18}
                />
            </div>
            <div className="space-y-4">{children}</div>
        </section>
    );
}

function FieldSkeleton({ labelWidth = 80, controlHeight = 44 }) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <Skeleton
                variant="text"
                width={labelWidth}
                height={12}
            />
            <Skeleton
                variant="rect"
                width="100%"
                height={controlHeight}
                className="rounded-sm"
            />
        </div>
    );
}

export default function ReceiptFormSkeleton() {
    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <div className="space-y-4">
                {/* ۱. قرارداد */}
                <SectionSkeleton
                    step={1}
                    titleWidth={60}
                >
                    <FieldSkeleton
                        labelWidth={80}
                        controlHeight={44}
                    />
                </SectionSkeleton>

                {/* ۲. اطلاعات وصولی */}
                <SectionSkeleton
                    step={2}
                    titleWidth={90}
                >
                    <div className="grid items-start gap-4 sm:grid-cols-2">
                        <FieldSkeleton
                            labelWidth={70}
                            controlHeight={44}
                        />
                        <FieldSkeleton
                            labelWidth={70}
                            controlHeight={44}
                        />
                    </div>

                    {/* روش پرداخت — ۴ دکمه h-10 */}
                    <div className="flex min-w-0 flex-col gap-1.5">
                        <Skeleton
                            variant="text"
                            width={70}
                            height={12}
                        />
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
                    </div>

                    {/* توضیحات textarea rows={3} */}
                    <FieldSkeleton
                        labelWidth={50}
                        controlHeight={96}
                    />
                </SectionSkeleton>
            </div>

            {/* نوار چسبان پایین */}
            <div
                className={`sticky bottom-0 z-40 flex items-center justify-between gap-3 rounded-sm border bg-white/90 p-3 shadow-lg backdrop-blur-md dark:bg-night-900/90 sm:px-5 ${LINE}`}
            >
                <div className="hidden min-w-0 space-y-1.5 sm:block">
                    <Skeleton
                        variant="text"
                        width={50}
                        height={11}
                    />
                    <Skeleton
                        variant="text"
                        width={100}
                        height={16}
                    />
                </div>
                <div className="flex w-full gap-2 sm:w-auto">
                    <Skeleton
                        variant="rect"
                        width={80}
                        height={44}
                        className="rounded-sm"
                    />
                    <Skeleton
                        variant="rect"
                        width={120}
                        height={44}
                        className="rounded-sm"
                    />
                </div>
            </div>
        </div>
    );
}
