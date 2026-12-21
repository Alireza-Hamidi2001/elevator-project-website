// app/dashboard/admin/users/(main)/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { almarai, estedad } from "@/app/_fonts/fonts";

const TH =
    "whitespace-nowrap bg-amber-800/10 border-y border-s border-amber-800/30 px-2 py-3 text-center text-xs text-amber-900 first:rounded-s-xl last:rounded-e-xl last:border-e dark:border-amber-200/20 dark:bg-amber-800/25 dark:text-amber-200";

const TD =
    "min-w-0 text-center xl:border-y xl:border-cream-200 xl:bg-white xl:px-3 xl:py-3.5 xl:align-middle xl:first:rounded-s-xl xl:first:border-s xl:last:rounded-e-xl xl:last:border-e dark:xl:border-night-700 dark:xl:bg-night-900";

const MUTED = "text-night-700/55 dark:text-cream-50/55";

function CardSkeleton() {
    return (
        <div className="grid grid-cols-2 content-start gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm dark:border-night-700 dark:bg-night-900 xl:hidden">
            {/* کاربر — col-span-2 */}
            <div className="col-span-2 flex items-center gap-3 px-10">
                <Skeleton
                    variant="circle"
                    width={44}
                    height={44}
                    className="shrink-0"
                />
                <div className="min-w-0 space-y-2">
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

            {/* شماره قرارداد */}
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton
                    variant="text"
                    width={60}
                    height={11}
                />
                <Skeleton
                    variant="rect"
                    width={80}
                    height={24}
                    className="rounded-md"
                />
            </div>

            {/* تاریخ قرارداد — col-span-2 */}
            <div className="order-1 col-span-2 flex flex-col items-center gap-2">
                <Skeleton
                    variant="text"
                    width={60}
                    height={11}
                />
                <div className="flex w-full justify-between gap-3 xl:w-52">
                    <Skeleton
                        variant="text"
                        width={60}
                        height={12}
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
                    height={6}
                    className="rounded-full"
                />
                <Skeleton
                    variant="text"
                    width={70}
                    height={11}
                />
            </div>

            {/* وضعیت قرارداد */}
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton
                    variant="text"
                    width={60}
                    height={11}
                />
                <Skeleton
                    variant="text"
                    width={70}
                    height={14}
                />
                <Skeleton
                    variant="text"
                    width={50}
                    height={11}
                />
            </div>

            {/* نقش */}
            <div className="order-2 flex flex-col items-center gap-1.5">
                <Skeleton
                    variant="text"
                    width={40}
                    height={11}
                />
                <Skeleton
                    variant="rect"
                    width={90}
                    height={28}
                    className="rounded-sm"
                />
            </div>

            {/* وضعیت حساب */}
            <div className="order-2 flex flex-col items-center gap-1.5">
                <Skeleton
                    variant="text"
                    width={60}
                    height={11}
                />
                <Skeleton
                    variant="rect"
                    width={72}
                    height={24}
                    className="rounded-full"
                />
            </div>

            {/* عملیات — absolute end-3 top-3 */}
            <div className="absolute end-3 top-3">
                <Skeleton
                    variant="circle"
                    width={32}
                    height={32}
                />
            </div>
        </div>
    );
}

function TableRowSkeleton() {
    return (
        <tr className="group xl:table-row">
            {/* ردیف */}
            <td
                className={`${TD} hidden w-14 text-center text-xs xl:table-cell ${MUTED}`}
            >
                <Skeleton
                    variant="text"
                    width={20}
                    height={12}
                    className="mx-auto"
                />
            </td>

            {/* کاربر */}
            <td className={`${TD} xl:px-3`}>
                <div className="flex items-center justify-center gap-3">
                    <Skeleton
                        variant="circle"
                        width={44}
                        height={44}
                        className="shrink-0"
                    />
                    <div className="min-w-0 space-y-2">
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

            {/* شماره قرارداد */}
            <td className={`${TD}`}>
                <Skeleton
                    variant="rect"
                    width={80}
                    height={24}
                    className="mx-auto rounded-md"
                />
            </td>

            {/* تاریخ قرارداد */}
            <td className={`${TD}`}>
                <div className="mx-auto w-52 space-y-2">
                    <div className="flex justify-between gap-3">
                        <Skeleton
                            variant="text"
                            width={60}
                            height={12}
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
                        height={6}
                        className="rounded-full"
                    />
                    <Skeleton
                        variant="text"
                        width={70}
                        height={11}
                    />
                </div>
            </td>

            {/* وضعیت قرارداد */}
            <td className={`${TD}`}>
                <div className="space-y-1.5">
                    <Skeleton
                        variant="text"
                        width={70}
                        height={14}
                        className="mx-auto"
                    />
                    <Skeleton
                        variant="text"
                        width={50}
                        height={11}
                        className="mx-auto"
                    />
                </div>
            </td>

            {/* نقش */}
            <td className={`${TD} w-96`}>
                <Skeleton
                    variant="rect"
                    width={120}
                    height={28}
                    className="mx-auto rounded-sm"
                />
            </td>

            {/* وضعیت حساب */}
            <td className={`${TD}`}>
                <Skeleton
                    variant="rect"
                    width={72}
                    height={24}
                    className="mx-auto rounded-full"
                />
            </td>

            {/* عملیات */}
            <td className={`${TD} text-center`}>
                <Skeleton
                    variant="circle"
                    width={32}
                    height={32}
                    className="mx-auto"
                />
            </td>
        </tr>
    );
}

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

                {/* فیلتر — متن‌ها واقعی */}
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
                <div className="space-y-3">
                    <Skeleton
                        variant="rect"
                        width={140}
                        height={28}
                        className="rounded-full"
                    />

                    {/* کارت‌ها (زیر xl) */}
                    <div className="grid gap-3 md:grid-cols-2 xl:hidden">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <CardSkeleton key={i} />
                        ))}
                    </div>

                    {/* جدول (xl به بالا) */}
                    <div className="hidden xl:block xl:overflow-x-auto">
                        <table className="w-full text-sm xl:table xl:border-separate xl:border-spacing-x-0 xl:border-spacing-y-2">
                            <thead className={estedad.className}>
                                <tr>
                                    <th className={TH}>ردیف</th>
                                    <th className={TH}>کاربر</th>
                                    <th className={TH}>شماره قرارداد</th>
                                    <th className={TH}>تاریخ قرارداد</th>
                                    <th className={TH}>وضعیت قرارداد</th>
                                    <th className={`${TH} w-96`}>نقش</th>
                                    <th className={TH}>وضعیت حساب</th>
                                    <th className={TH}>عملیات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <TableRowSkeleton key={i} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
