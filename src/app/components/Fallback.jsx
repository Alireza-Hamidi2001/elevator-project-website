// app/components/Fallback.jsx
import { almarai, estedad } from "@/app/_fonts/fonts";
import Skeleton from "@/app/components/Skeleton";
import { FaFileInvoice } from "react-icons/fa";

import { BiSolidMessageRounded } from "react-icons/bi";

function UserTicketsSkeleton({ rows = 3 }) {
    return (
        <div className="space-y-3 sm:space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div
                    key={i}
                    className="group overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800"
                >
                    {/* خلاصه‌ی details: همان گرید و پدینگ */}
                    <div className="relative grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                        {/* نوار وضعیت */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                        />

                        {/* آیکون پیام: h-11 w-11 sm:h-12 sm:w-12 rounded-full */}
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100 border border-sky-700/50 text-sky-700/40 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300/40">
                            <BiSolidMessageRounded className="text-xl" />
                        </span>

                        {/* عنوان تیکت + تعداد پیام */}
                        <div className="min-w-0 space-y-1.5">
                            <Skeleton
                                variant="text"
                                width={150}
                                height={16}
                            />
                            <Skeleton
                                variant="text"
                                width={70}
                                height={12}
                            />
                        </div>

                        {/* پیل وضعیت + تاریخ/ساعت */}
                        <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                            <Skeleton
                                variant="rect"
                                width={60}
                                height={22}
                                className="rounded-full"
                            />
                            <div className="flex flex-col gap-1">
                                <Skeleton
                                    variant="text"
                                    width={90}
                                    height={11}
                                />
                                <Skeleton
                                    variant="text"
                                    width={60}
                                    height={11}
                                />
                            </div>
                        </div>

                        {/* فلش شورون */}
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 dark:border-white/20 dark:bg-night-700">
                            <Skeleton
                                variant="circle"
                                width={10}
                                height={10}
                            />
                        </span>
                    </div>
                </div>
            ))}

            {/* پجینیشن */}
            <div className="flex items-center justify-center gap-2">
                <Skeleton
                    variant="rect"
                    width={60}
                    height={36}
                    className="rounded-sm"
                />
                <div className="flex gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            variant="rect"
                            width={36}
                            height={36}
                            className="rounded-sm"
                        />
                    ))}
                </div>
                <Skeleton
                    variant="rect"
                    width={60}
                    height={36}
                    className="rounded-sm"
                />
            </div>
        </div>
    );
}

function UserReviewsSkeleton({ rows = 3 }) {
    return (
        <div className="flex flex-col gap-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div
                    key={i}
                    className="overflow-hidden rounded-sm border border-night-700/10 bg-white shadow-sm dark:border-cream-50/10 dark:bg-night-800"
                >
                    <div className="flex w-full items-center justify-between gap-3 px-5 py-4 text-right">
                        {/* پیل وضعیت + ستاره‌ها */}
                        <div className="flex items-center gap-2">
                            <Skeleton
                                variant="rect"
                                width={90}
                                height={22}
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
                            <Skeleton variant="text" width={130} height={12} />
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/10 dark:border-night-700 dark:bg-night-800">
                                <Skeleton variant="circle" width={10} height={10} />
                            </span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─────────────────────────── invoices ──────────────────────────
// app/components/Fallback.jsx — جایگزین InvoicesSkeleton قبلی کن

function InvoicesSkeleton({ rows = 3 }) {
    return (
        <div className="space-y-4">
            <div className="space-y-3 sm:space-y-4">
                {Array.from({ length: rows }).map((_, i) => (
                    <div
                        key={i}
                        className="group overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800"
                    >
                        {/* هدر فاکتور: همان گرید و پدینگ UserInvoicesList */}
                        <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                            {/* نوار رنگی سمت شروع */}
                            <span
                                aria-hidden="true"
                                className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                            />

                            {/* آیکون ۴۸×۴۸ */}
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100 border border-sky-700/50 text-sky-700/40 sm:h-12 sm:w-12 dark:bg-sky-500/20 dark:text-sky-300/40">
                                <FaFileInvoice className="h-5 w-5" />
                            </span>

                            {/* تاریخ + ساعت: دو خط */}
                            <div className="min-w-0 space-y-1.5">
                                <Skeleton variant="text" width={100} height={13} />
                                <Skeleton variant="text" width={60} height={13} />
                            </div>

                            {/* مبلغ + دکمه‌ی پرینت (در موبایل خط پایین) */}
                            <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                                <Skeleton variant="text" width={110} height={20} />
                                <Skeleton
                                    variant="rect"
                                    width={80}
                                    height={32}
                                    className="rounded-sm"
                                />
                            </div>

                            {/* فلش شورون */}
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 dark:border-white/20 dark:bg-night-700">
                                <Skeleton variant="circle" width={10} height={10} />
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* پجینیشن */}
            <div className="flex items-center justify-center gap-2 mt-6">
                <Skeleton variant="rect" width={60} height={36} className="rounded-sm" />
                <div className="flex gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            variant="rect"
                            width={36}
                            height={36}
                            className="rounded-sm"
                        />
                    ))}
                </div>
                <Skeleton variant="rect" width={60} height={36} className="rounded-sm" />
            </div>
        </div>
    );
}
// ─────────────────────────── helpers ───────────────────────────
const CARD =
    "rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-900";
const MUTED = "text-night-700/55 dark:text-cream-50/55";
const TH =
    "px-5 py-3.5 text-sm text-right border-l border-white/40 whitespace-nowrap";

// ─────────────────────────── table ─────────────────────────────
function TableSkeleton({ rows = 5, columns = 7 }) {
    return (
        <div className="space-y-4">
            {/* شمارنده بالای جدول */}
            <Skeleton
                variant="rect"
                width={140}
                height={28}
                className="rounded-full"
            />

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
                        {Array.from({ length: rows }).map((_, row) => (
                            <tr
                                key={row}
                                className="odd:bg-white even:bg-amber-800/10 dark:odd:bg-night-950/10 dark:even:bg-night-950/60"
                            >
                                <td className="whitespace-nowrap px-5 py-3.5 text-center">
                                    <Skeleton
                                        variant="text"
                                        width={20}
                                        height={12}
                                        className="mx-auto"
                                    />
                                </td>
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
                                <td className="px-5 py-3.5">
                                    <div className="space-y-2">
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
                                    </div>
                                </td>
                                <td className="hidden lg:table-cell px-5 py-3.5">
                                    <div className="space-y-2">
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
                                <td className="px-5 py-3.5">
                                    <Skeleton
                                        variant="rect"
                                        width={56}
                                        height={24}
                                        className="mx-auto rounded-full"
                                    />
                                </td>
                                <td className="px-5 py-3.5">
                                    <Skeleton
                                        variant="rect"
                                        width={72}
                                        height={24}
                                        className="mx-auto rounded-full"
                                    />
                                </td>
                                <td className="px-5 py-3.5 text-center">
                                    <Skeleton
                                        variant="circle"
                                        width={28}
                                        height={28}
                                        className="mx-auto"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* پجینیشن */}
            <div className="flex items-center justify-center gap-4 mt-8">
                <Skeleton
                    variant="rect"
                    width={42}
                    height={42}
                    className="rounded-xl"
                />
                <Skeleton
                    variant="text"
                    width={100}
                    height={14}
                />
                <Skeleton
                    variant="rect"
                    width={42}
                    height={42}
                    className="rounded-xl"
                />
            </div>
        </div>
    );
}

// ─────────────────────────── list (reviews/tickets) ─────────────
// app/components/Fallback.jsx — بخش ListSkeleton
function ListSkeleton({ rows = 5, kind = "review" }) {
    const isTicket = kind === "ticket";
    return (
        <div className="space-y-3 sm:space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div
                    key={i}
                    className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800"
                >
                    {/* خلاصه‌ی آکاردئون — دقیقاً همان گرید و پدینگ Accordion */}
                    <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                        {/* نوار وضعیت سمت شروع (همان absolute inset-y-0 start-0) */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                        />

                        {/* آواتار ۴۸×۴۸ */}
                        <Skeleton
                            variant="circle"
                            width={48}
                            height={48}
                            className="shrink-0"
                        />

                        {/* نام + موضوع/شماره */}
                        <div className="min-w-0 space-y-2">
                            <Skeleton variant="text" width={130} height={16} />
                            <Skeleton
                                variant="text"
                                width={isTicket ? 100 : 110}
                                height={12}
                            />
                        </div>

                        {/* وضعیت + تاریخ/ساعت */}
                        <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                            <Skeleton
                                variant="rect"
                                width={70}
                                height={22}
                                className={isTicket ? "rounded-full" : "rounded-sm"}
                            />
                            <div className="flex flex-col gap-1">
                                <Skeleton variant="text" width={90} height={11} />
                                <Skeleton variant="text" width={60} height={11} />
                            </div>
                        </div>

                        {/* دکمه‌ی شورون (همان h-8 w-8 rounded-full) */}
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 dark:border-white/20 dark:bg-night-700">
                            <Skeleton variant="circle" width={12} height={12} />
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─────────────────────────── contracts ─────────────────────────
function ContractsSkeleton({ rows = 4 }) {
    return (
        <div className="space-y-3 sm:space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div
                    key={i}
                    className="overflow-hidden rounded-sm border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800"
                >
                    {/* خلاصه‌ی Accordion — همان گرید و پدینگ */}
                    <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3.5 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4 sm:px-5">
                        {/* نوار وضعیت */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-y-0 start-0 w-0.5 bg-gray-300 dark:bg-night-700"
                        />

                        {/* آواتار ۴۸×۴۸ */}
                        <Skeleton
                            variant="circle"
                            width={48}
                            height={48}
                            className="shrink-0"
                        />

                        {/* نام + سطح خدمات */}
                        <div className="min-w-0 space-y-2">
                            <Skeleton variant="text" width={150} height={16} />
                            <Skeleton variant="text" width={110} height={12} />
                        </div>

                        {/* پیل وضعیت + تاریخ‌ها */}
                        <div className="order-last col-span-3 flex items-center justify-between gap-4 border-t border-cream-300/70 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 dark:border-night-700/70">
                            <Skeleton
                                variant="rect"
                                width={70}
                                height={24}
                                className="rounded-sm"
                            />
                            <div className="flex flex-col gap-1.5">
                                <Skeleton variant="text" width={100} height={11} />
                                <Skeleton variant="text" width={100} height={11} />
                            </div>
                        </div>

                        {/* دکمه‌ی شورون */}
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/15 dark:border-white/20 dark:bg-night-700">
                            <Skeleton variant="circle" width={12} height={12} />
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─────────────────────────── cards (KPI + charts) ──────────────
function CardsSkeleton() {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className={`${CARD} flex items-center gap-3 p-4`}
                    >
                        <Skeleton
                            variant="rect"
                            width={40}
                            height={40}
                            className="rounded-xl shrink-0"
                        />
                        <div className="flex-1 space-y-2">
                            <Skeleton
                                variant="text"
                                width="70%"
                                height={12}
                            />
                            <Skeleton
                                variant="text"
                                width={40}
                                height={22}
                            />
                        </div>
                    </div>
                ))}
            </div>
            <Skeleton
                variant="rect"
                width="100%"
                height={300}
                className="rounded-xl"
            />
        </div>
    );
}

// ─────────────────────────── mapper ────────────────────────────
const VARIANTS = {
    table: () => <TableSkeleton />,
    list: () => <ListSkeleton kind="review" />,
    chat: () => <ListSkeleton kind="ticket" />,
    cards: () => <CardsSkeleton />,
    invoices: () => <InvoicesSkeleton />,
    userReviews: () => <UserReviewsSkeleton />,
    userTickets: () => <UserTicketsSkeleton />,
    contracts: () => <ContractsSkeleton />,
};

// ─────────────────────────── Fallback ──────────────────────────
export function Fallback({ variant = "table", message }) {
    const render = VARIANTS[variant];
    return (
        <div className="space-y-4">
            {message && (
                <p
                    className={`text-xs ${MUTED}`}
                    aria-live="polite"
                >
                    {message}
                </p>
            )}
            {render ? (
                render()
            ) : (
                <Skeleton
                    variant="rect"
                    width="100%"
                    height={200}
                    className="rounded-sm"
                />
            )}
        </div>
    );
}
