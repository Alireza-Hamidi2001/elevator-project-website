// app/dashboard/admin/users/(main)/loading.jsx
import { almarai, estedad } from "@/app/_fonts/fonts";
import UserlistSkeleton from "./UserlistSkeleton";

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                {/* هدر — دقیقاً مثل page.js */}
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        مدیریت کاربران
                    </h1>
                    <p
                        className={`${estedad.className} mt-1 text-sm text-night-700/60 dark:text-cream-50/60`}
                    >
                        مشاهده لیست کاربران، بررسی اطلاعات و کنترل وضعیت دسترسی
                        آن‌ها.
                    </p>
                </div>

                {/* فیلتر — متن‌ها واقعی، دکمه‌ها غیرفعال */}
                <div className="grid grid-cols-2 sm:grid-cols-[3fr_1fr_1fr_1fr_1fr] items-center gap-2">
                    <span className="text-sm col-span-2 sm:col-auto font-medium text-night-700 dark:text-cream-50 ml-1">
                        وضعیت قرارداد:
                    </span>
                    {["همه", "رو به پایان", "منقضی", "معتبر"].map(
                        (label, i) => (
                            <div
                                key={i}
                                className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-amber-800/20 dark:border-night-700 bg-cream-50 dark:bg-night-800 text-night-700/40 dark:text-cream-50/40 text-center"
                            >
                                {label}
                            </div>
                        ),
                    )}
                </div>

                {/* لیست — skeleton مشترک با Suspense */}
                <UserlistSkeleton />
            </div>
        </div>
    );
}
