// app/dashboard/admin/users/UserFinancialModalSkeleton.jsx
"use client";

import Skeleton from "@/app/components/Skeleton";
import { FaHistory } from "react-icons/fa";
import { FaMoneyCheckDollar } from "react-icons/fa6";

// همان ساختار یک آیتم فاکتور در بخش «فاکتورها و وضعیت پرداخت»
function InvoiceRowSkeleton() {
    return (
        <div className="flex items-center justify-between rounded-xl border border-amber-800/10 bg-amber-800/5 p-3 text-sm dark:border-cream-50/10 dark:bg-night-900">
            <div className="space-y-2">
                <Skeleton
                    variant="text"
                    width={100}
                    height={14}
                />
                <Skeleton
                    variant="text"
                    width={160}
                    height={12}
                />
            </div>
            <Skeleton
                variant="rect"
                width={72}
                height={24}
                className="rounded-lg"
            />
        </div>
    );
}

// همان ساختار یک آیتم در «تاریخچه پرداخت‌ها»
function PaymentRowSkeleton() {
    return (
        <div className="flex items-center justify-between rounded-xl border border-amber-800/10 bg-amber-800/5 p-3 text-sm dark:border-cream-50/10 dark:bg-night-900">
            <div className="flex items-center gap-2">
                <Skeleton
                    variant="circle"
                    width={16}
                    height={16}
                />
                <div className="space-y-2">
                    <Skeleton
                        variant="text"
                        width={90}
                        height={14}
                    />
                    <Skeleton
                        variant="text"
                        width={130}
                        height={12}
                    />
                </div>
            </div>
            <Skeleton
                variant="text"
                width={30}
                height={12}
            />
        </div>
    );
}

export default function UserFinancialModalSkeleton() {
    return (
        <div className="space-y-6">
            {/* کارت بدهی کل */}
            <div className="rounded-xl bg-amber-800/10 p-4 text-center dark:bg-night-900">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-400/60">
                    کل بدهی فعلی
                </p>
                <div className="mt-1 flex items-center justify-center gap-2">
                    <Skeleton
                        variant="text"
                        width={120}
                        height={28}
                    />
                    <span className="text-sm font-normal text-amber-800 dark:text-amber-400">
                        ریال
                    </span>
                </div>
            </div>

            {/* دکمه ثبت پرداخت */}
            <div className="flex justify-end">
                <Skeleton
                    variant="rect"
                    width={150}
                    height={38}
                    className="rounded-sm"
                />
            </div>

            {/* فاکتورها و وضعیت پرداخت */}
            <div>
                <h3 className="mb-3 flex items-center gap-2 text-night-800 dark:text-cream-50">
                    <FaMoneyCheckDollar className="h-5 w-5" />
                    فاکتورها و وضعیت پرداخت
                </h3>
                <div className="space-y-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <InvoiceRowSkeleton key={i} />
                    ))}
                </div>
            </div>

            {/* تاریخچه پرداخت‌ها */}
            <div>
                <h3 className="mb-3 flex items-center gap-2 text-night-800 dark:text-cream-50">
                    <FaHistory />
                    تاریخچه پرداخت‌ها
                </h3>
                <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <PaymentRowSkeleton key={i} />
                    ))}
                </div>
            </div>
        </div>
    );
}
