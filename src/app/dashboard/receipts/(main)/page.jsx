// app/dashboard/receipts/page.jsx
import { Suspense } from "react";
import Link from "next/link";
import { almarai } from "@/app/_fonts/fonts";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { RECEIPT_MANAGER_ROLES } from "@/_lib/receipt";
import ReceiptList from "../ReceiptList";
import ReceiptListSkeleton from "../ReceiptListSkeleton";

export const metadata = { title: "وصولی‌ها" };

// دکمه جدا stream می‌شود تا هدر صفحه منتظر خواندن پروفایل نماند
// (getCurrentProfile با cache() در همان درخواست فقط یک بار اجرا می‌شود)
async function NewReceiptButton() {
    const profile = await getCurrentProfile();
    if (!RECEIPT_MANAGER_ROLES.includes(profile?.role)) return null;

    return (
        <Link
            href="/dashboard/receipts/new"
            className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
        >
            + ثبت وصولی جدید
        </Link>
    );
}

export default function ReceiptsPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            لیست وصولی ها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            شما میتوانید لیست تمام وصولی ها و اطلاعات مربوط به
                            آنها را ملاحظه کنید.
                        </p>
                    </div>
                    <Suspense fallback={null}>
                        <NewReceiptButton />
                    </Suspense>
                </div>

                <Suspense fallback={<ReceiptListSkeleton />}>
                    <ReceiptList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
