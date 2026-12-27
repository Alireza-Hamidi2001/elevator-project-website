// app/dashboard/proforma/new/skeleton/ProformaFormSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

const SECTION =
    "flex flex-col gap-3 rounded-lg border border-night-700/10 bg-white p-3.5 dark:border-cream-50/10 dark:bg-night-900 sm:p-5";

function FieldSkeleton({ labelWidth = 80, controlHeight = 44 }) {
    return (
        <div className="flex min-w-0 flex-col gap-1">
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
            <div className="min-h-[16px]" />
        </div>
    );
}

function ItemRowSkeleton() {
    return (
        <div className="grid grid-cols-2 items-start gap-x-2 gap-y-2 rounded-sm border border-night-700/10 bg-cream-50/60 p-2.5 dark:border-cream-50/10 dark:bg-night-800/40 sm:grid-cols-12 sm:p-3">
            <div className="col-span-full flex min-w-0 flex-col gap-1 sm:col-span-2">
                <Skeleton
                    variant="text"
                    width={40}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="col-span-2 flex min-w-0 flex-col gap-1 sm:col-span-3">
                <Skeleton
                    variant="text"
                    width={50}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="flex min-w-0 flex-col gap-1 sm:col-span-1">
                <Skeleton
                    variant="text"
                    width={40}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="flex min-w-0 flex-col gap-1 sm:col-span-1">
                <Skeleton
                    variant="text"
                    width={40}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                <Skeleton
                    variant="text"
                    width={50}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                <Skeleton
                    variant="text"
                    width={50}
                    height={12}
                />
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={44}
                    className="rounded-sm"
                />
                <div className="min-h-[16px]" />
            </div>

            <div className="hidden sm:col-span-1 sm:flex sm:justify-end sm:pt-[22px]">
                <Skeleton
                    variant="circle"
                    width={36}
                    height={36}
                />
            </div>
        </div>
    );
}

export default function ProformaFormSkeleton() {
    return (
        <div className="mx-auto my-3 flex max-w-3xl flex-col gap-3 px-3 sm:my-6 sm:gap-4 sm:px-0">
            <div className="flex flex-col gap-3 sm:gap-8">
                <section className={SECTION}>
                    <Skeleton
                        variant="text"
                        width={120}
                        height={16}
                    />

                    {/* radio toggle */}
                    <div className="flex gap-2">
                        <Skeleton
                            variant="rect"
                            width="50%"
                            height={44}
                            className="rounded-sm"
                        />
                        <Skeleton
                            variant="rect"
                            width="50%"
                            height={44}
                            className="rounded-sm"
                        />
                    </div>

                    {/* قرارداد */}
                    <FieldSkeleton
                        labelWidth={50}
                        controlHeight={44}
                    />

                    {/* عنوان */}
                    <FieldSkeleton
                        labelWidth={100}
                        controlHeight={44}
                    />
                </section>

                <section className={SECTION}>
                    <div className="flex items-center justify-between">
                        <Skeleton
                            variant="text"
                            width={60}
                            height={16}
                        />
                        <Skeleton
                            variant="rect"
                            width={50}
                            height={22}
                            className="rounded-full"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <ItemRowSkeleton />
                    </div>

                    <Skeleton
                        variant="rect"
                        width="100%"
                        height={40}
                        className="rounded-sm"
                    />
                </section>
            </div>

            <div className="sticky z-40 -mx-3 border-t border-night-700/10 bg-white/85 px-3 py-2.5 backdrop-blur-md dark:border-cream-50/10 dark:bg-night-900/85 sm:mx-0 sm:rounded-lg sm:border sm:px-5">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1.5">
                        <Skeleton
                            variant="text"
                            width={40}
                            height={11}
                        />
                        <Skeleton
                            variant="text"
                            width={100}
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
