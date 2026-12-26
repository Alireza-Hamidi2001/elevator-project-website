// app/dashboard/users/[id]/UserInfoSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function InfoRowSkeleton() {
    return (
        <div className="flex min-w-0 items-center gap-3 rounded-sm border border-cream-300 bg-cream-50/70 px-3 py-2.5 dark:border-night-700 dark:bg-night-900/40">
            <Skeleton
                variant="rect"
                width={32}
                height={32}
                className="shrink-0 rounded-lg"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton
                    variant="text"
                    width={60}
                    height={11}
                />
                <Skeleton
                    variant="text"
                    width={100}
                    height={14}
                />
            </div>
        </div>
    );
}

export default function UserInfoSkeleton() {
    return (
        <section className="overflow-hidden rounded-md border border-cream-300 bg-white shadow-sm dark:border-night-700 dark:bg-night-800">
            {/* بنر گرادیانی */}
            <div className="h-16 bg-gradient-to-l from-blue-600/15 via-sky-500/10 to-amber-500/15 sm:h-20 dark:from-blue-500/20 dark:via-sky-500/10 dark:to-amber-500/10" />

            <div className="px-4 pb-4 sm:px-6 sm:pb-6">
                <div className="-mt-8 flex flex-wrap items-end gap-4 sm:-mt-10">
                    {/* آواتار ۶۴×۶۴ / ۸۰×۸۰ */}
                    <Skeleton
                        variant="circle"
                        width={80}
                        height={80}
                        className="shrink-0 border-4 border-white dark:border-night-800"
                    />

                    <div className="min-w-0 space-y-2 pb-1">
                        {/* نام */}
                        <Skeleton
                            variant="text"
                            width={140}
                            height={20}
                        />
                        {/* پیل نقش + وضعیت */}
                        <div className="flex flex-wrap items-center gap-2">
                            <Skeleton
                                variant="rect"
                                width={90}
                                height={22}
                                className="rounded-full"
                            />
                            <Skeleton
                                variant="rect"
                                width={60}
                                height={22}
                                className="rounded-full"
                            />
                        </div>
                    </div>
                </div>

                {/* ۵ InfoRow در گرید ۲/۳/۵ */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <InfoRowSkeleton key={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}
