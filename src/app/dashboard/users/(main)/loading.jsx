// app/dashboard/admin/users/(main)/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai, estedad } from "@/app/_fonts/fonts";

const TH =
    "px-5 py-3.5 text-sm text-right border-l border-white/40 whitespace-nowrap";

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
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

                {/* شمارنده */}
                <Skeleton
                    variant="rect"
                    width={140}
                    height={28}
                    className="rounded-full"
                />

                {/* جدول */}
                <div className="overflow-x-auto rounded-md border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-900">
                    <table
                        className={`w-full min-w-[44rem] border border-white/5 text-sm ${estedad.className}`}
                    >
                        <thead
                            className={`${almarai.className} bg-amber-800 text-cream-50 dark:bg-black dark:text-white border border-white/40`}
                        >
                            <tr>
                                <th className={`${TH} w-16`}>ردیف</th>
                                <th className={TH}>کاربر</th>
                                <th className={TH}>تاریخ قرارداد</th>
                                <th className={`${TH} hidden lg:table-cell`}>
                                    وضعیت قرارداد
                                </th>
                                <th className={TH}>نقش</th>
                                <th className={TH}>وضعیت حساب</th>
                                <th className={`${TH} w-16`}>عملیات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: 10 }).map((_, row) => (
                                <tr
                                    key={row}
                                    className="odd:bg-white even:bg-amber-800/10 dark:odd:bg-night-950/10 dark:even:bg-night-950/60"
                                >
                                    {/* ردیف */}
                                    <td className="whitespace-nowrap px-5 py-3.5 text-center">
                                        <Skeleton
                                            variant="text"
                                            width={20}
                                            height={12}
                                            className="mx-auto"
                                        />
                                    </td>

                                    {/* کاربر — آواتار + نام + عنوان شغلی */}
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <Skeleton
                                                variant="circle"
                                                width={40}
                                                height={40}
                                            />
                                            <div className="space-y-2">
                                                <Skeleton
                                                    variant="text"
                                                    width={120}
                                                    height={14}
                                                />
                                                <Skeleton
                                                    variant="text"
                                                    width={80}
                                                    height={12}
                                                />
                                            </div>
                                        </div>
                                    </td>

                                    {/* تاریخ قرارداد — ۳ خط (شروع/پایان/شماره) */}
                                    <td className="px-5 py-3.5">
                                        <div className="space-y-1.5">
                                            <Skeleton
                                                variant="text"
                                                width={130}
                                                height={12}
                                            />
                                            <Skeleton
                                                variant="text"
                                                width={130}
                                                height={12}
                                            />
                                            <Skeleton
                                                variant="text"
                                                width={90}
                                                height={11}
                                            />
                                        </div>
                                    </td>

                                    {/* وضعیت قرارداد — ۲ خط */}
                                    <td className="hidden lg:table-cell px-5 py-3.5">
                                        <div className="space-y-1.5">
                                            <Skeleton
                                                variant="text"
                                                width={70}
                                                height={14}
                                            />
                                            <Skeleton
                                                variant="text"
                                                width={90}
                                                height={12}
                                            />
                                        </div>
                                    </td>

                                    {/* نقش — پیل */}
                                    <td className="px-5 py-3.5">
                                        <Skeleton
                                            variant="rect"
                                            width={100}
                                            height={24}
                                            className="mx-auto rounded-full"
                                        />
                                    </td>

                                    {/* وضعیت حساب — پیل با نقطه */}
                                    <td className="px-5 py-3.5">
                                        <Skeleton
                                            variant="rect"
                                            width={72}
                                            height={24}
                                            className="mx-auto rounded-full"
                                        />
                                    </td>

                                    {/* عملیات — دکمه سه‌نقطه */}
                                    <td className="px-5 py-3.5 text-center">
                                        <Skeleton
                                            variant="circle"
                                            width={32}
                                            height={32}
                                            className="mx-auto"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
