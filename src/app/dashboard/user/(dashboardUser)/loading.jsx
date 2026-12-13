// app/dashboard/profile/loading.jsx
import Skeleton from "@/app/components/Skeleton";
import { estedad } from "@/app/_fonts/fonts";
import {
    FaPhone,
    FaIdCard,
    FaEnvelope,
    FaMapMarkerAlt,
    FaCalendarAlt,
} from "react-icons/fa";

const INFO_LABELS = [
    { icon: FaPhone, label: "شماره تلفن" },
    { icon: FaIdCard, label: "کد ملی" },
    { icon: FaEnvelope, label: "ایمیل" },
    { icon: FaMapMarkerAlt, label: "آدرس", fullWidth: true },
];

export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm min-h-[calc(100vh-4rem)]">
            {/* همان کارت ProfileCard */}
            <div
                className={`${estedad.className} overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm dark:border-night-700 dark:bg-night-800`}
            >
                {/* بنر h-26 */}
                <div className="relative h-26 overflow-hidden bg-gray-100 dark:bg-night-900/40" />

                <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                    {/* آواتار + نام + نقش + شغل */}
                    <div className="relative -mt-12 flex flex-col items-center gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:gap-5">
                        <div className="relative shrink-0">
                            <Skeleton
                                variant="circle"
                                width={112}
                                height={112}
                                className="ring-4 ring-white dark:ring-night-800"
                            />
                            {/* نشانگر فعال/غیرفعال */}
                            <span className="absolute bottom-1 left-1 h-6 w-6 rounded-full border-[3px] border-white dark:border-night-800 bg-gray-300 dark:bg-night-700" />
                        </div>

                        <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:items-start sm:pb-1 sm:text-right">
                            <Skeleton
                                variant="text"
                                width={180}
                                height={30}
                            />
                            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                <Skeleton
                                    variant="rect"
                                    width={56}
                                    height={22}
                                    className="rounded-full"
                                />
                                <Skeleton
                                    variant="text"
                                    width={90}
                                    height={14}
                                />
                            </div>
                        </div>
                    </div>

                    {/* خط جداکننده */}
                    <div className="my-6 h-px w-full bg-linear-to-l from-transparent via-night-700/10 to-transparent dark:via-cream-50/10" />

                    {/* اطلاعات تماس: ۴ آیتم (آدرس تمام‌عرض) */}
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {INFO_LABELS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.label}
                                    className={`flex items-start gap-3 p-3.5 rounded-xl border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-900 ${
                                        item.fullWidth ? "sm:col-span-2" : ""
                                    }`}
                                >
                                    {/* آیکون: h-10 w-10 */}
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-night-800 border border-cream-100 dark:border-night-700 text-night-700/40 dark:text-cream-50/40">
                                        <Icon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        {/* لیبل واقعی */}
                                        <dt className="text-xs text-night-700/55 dark:text-cream-50/55">
                                            {item.label}
                                        </dt>
                                        {/* مقدار Skeleton */}
                                        <dd className="mt-1">
                                            <Skeleton
                                                variant="text"
                                                width="70%"
                                                height={16}
                                            />
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>

                    {/* بخش قرارداد */}
                    <section className="mt-4 rounded-xl border border-amber-800/30 bg-amber-800/5 p-4 sm:p-5 dark:border-night-700 dark:bg-night-900">
                        {/* هدر قرارداد: عنوان واقعی */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-sm text-night-900 dark:text-cream-50">
                                <FaCalendarAlt
                                    className="h-4 w-4 text-night-700/70 dark:text-cream-50/70"
                                    aria-hidden="true"
                                />
                                قرارداد
                            </h3>
                            {/* پیل وضعیت */}
                            <Skeleton
                                variant="rect"
                                width={150}
                                height={24}
                                className="rounded-full"
                            />
                        </div>

                        {/* نوار پیشرفت */}
                        <div className="mt-5">
                            <div className="flex items-end justify-between gap-3">
                                <div className="flex items-baseline gap-1">
                                    <Skeleton
                                        variant="text"
                                        width={40}
                                        height={28}
                                    />
                                    <span className="text-lg leading-none text-night-700/40 dark:text-cream-50/40">
                                        ٪
                                    </span>
                                    <span className="ms-1 text-xs font-medium text-night-700/55 dark:text-cream-50/55">
                                        سپری‌شده
                                    </span>
                                </div>
                                <Skeleton
                                    variant="text"
                                    width={80}
                                    height={12}
                                />
                            </div>

                            <div className="relative mt-4 h-3 rounded-full bg-night-700/10 dark:bg-cream-50/10">
                                <Skeleton
                                    variant="rect"
                                    width="60%"
                                    height={12}
                                    className="rounded-full"
                                />
                                {/* دستگیره */}
                                <span className="absolute end-0 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-[3px] border-white dark:border-night-900 bg-gray-300 dark:bg-night-700 shadow-md" />
                            </div>
                        </div>

                        {/* تاریخ شروع / پایان: لیبل واقعی، مقدار Skeleton */}
                        <div className="mt-4 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                                    شروع قرارداد
                                </p>
                                <div className="mt-1">
                                    <Skeleton
                                        variant="text"
                                        width={90}
                                        height={14}
                                    />
                                </div>
                            </div>
                            <div className="text-end">
                                <p className="text-xs text-night-700/55 dark:text-cream-50/55">
                                    پایان قرارداد
                                </p>
                                <div className="mt-1">
                                    <Skeleton
                                        variant="text"
                                        width={90}
                                        height={14}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
