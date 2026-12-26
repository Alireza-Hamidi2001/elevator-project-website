// app/dashboard/user/review/new/skeleton/ReviewFormSkeleton.jsx
import Skeleton from "@/app/components/Skeleton";

export default function ReviewFormSkeleton() {
    return (
        <div className="flex flex-col gap-4 rounded-sm border border-amber-800/30 bg-amber-800/5 p-6 dark:border-night-700 dark:bg-night-800">
            {/* امتیاز */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                    <Skeleton
                        variant="circle"
                        width={14}
                        height={14}
                    />
                    <Skeleton
                        variant="text"
                        width={100}
                        height={12}
                    />
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Skeleton
                                key={s}
                                variant="circle"
                                width={24}
                                height={24}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* متن نظر */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                    <Skeleton
                        variant="circle"
                        width={14}
                        height={14}
                    />
                    <Skeleton
                        variant="text"
                        width={60}
                        height={12}
                    />
                </div>
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={128}
                    className="rounded-md"
                />
                <div className="flex justify-between">
                    <Skeleton
                        variant="text"
                        width={100}
                        height={11}
                    />
                    <Skeleton
                        variant="text"
                        width={60}
                        height={11}
                    />
                </div>
            </div>

            {/* دکمه ثبت + یادآوری */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <Skeleton
                    variant="rect"
                    width={110}
                    height={40}
                    className="rounded-lg"
                />
                <Skeleton
                    variant="text"
                    width={220}
                    height={12}
                />
            </div>
        </div>
    );
}
