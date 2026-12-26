// app/dashboard/user/review/skeleton/ReviewListSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

function ReviewCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-sm border border-night-700/10 bg-white shadow-sm dark:border-cream-50/10 dark:bg-night-800">
            <div className="flex w-full items-center justify-between gap-3 px-5 py-4 text-right">
                {/* پیل وضعیت + ستاره‌ها */}
                <div className="flex items-center gap-2">
                    <Skeleton
                        variant="rect"
                        width={90}
                        height={24}
                        className="rounded-md"
                    />
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Skeleton
                                key={s}
                                variant="circle"
                                width={14}
                                height={14}
                            />
                        ))}
                    </div>
                </div>

                {/* تاریخ + فلش */}
                <div className="flex items-center gap-3">
                    <Skeleton
                        variant="text"
                        width={130}
                        height={12}
                    />
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/10 dark:border-night-700 dark:bg-night-800">
                        <Skeleton
                            variant="circle"
                            width={12}
                            height={12}
                        />
                    </span>
                </div>
            </div>
        </div>
    );
}

export default function ReviewListSkeleton({ rows = 3 }) {
    return (
        <div className="flex flex-col gap-4">
            {Array.from({ length: rows }).map((_, i) => (
                <ReviewCardSkeleton key={i} />
            ))}
        </div>
    );
}