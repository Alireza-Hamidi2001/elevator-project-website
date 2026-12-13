// app/dashboard/admin/users/UserInvoicesModalSkeleton.jsx
"use client";

import Skeleton from "@/app/components/Skeleton";
import { FaFileInvoice } from "react-icons/fa";

function InvoiceCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
            <div className="relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3 text-right sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-4">
                <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-1 bg-gray-300 dark:bg-night-700"
                />

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
                    <FaFileInvoice className="h-4 w-4 text-night-700/40 dark:text-cream-50/40" />
                </span>

                <div className="min-w-0 space-y-1">
                    <Skeleton
                        variant="text"
                        width={100}
                        height={13}
                    />
                    <Skeleton
                        variant="text"
                        width={55}
                        height={11}
                    />
                </div>

                <div className="order-last col-span-3 flex items-center justify-between gap-3 border-t border-amber-800/20 pt-3 sm:order-none sm:col-span-1 sm:justify-end sm:gap-4 sm:border-0 sm:pt-0 dark:border-night-700">
                    <Skeleton
                        variant="rect"
                        width={80}
                        height={22}
                        className="rounded-lg"
                    />
                    <Skeleton
                        variant="circle"
                        width={28}
                        height={28}
                    />
                </div>

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800">
                    <Skeleton
                        variant="circle"
                        width={10}
                        height={10}
                    />
                </span>
            </div>
        </div>
    );
}

export default function UserInvoicesModalSkeleton() {
    return (
        <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
                <InvoiceCardSkeleton key={i} />
            ))}
        </div>
    );
}
