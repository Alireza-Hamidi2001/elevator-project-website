// app/dashboard/receipts/new/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import NewReceiptContent from "./NewReceiptContent";
import NewReceiptSkeleton from "./NewReceiptSkeleton";

export const metadata = { title: "ثبت وصولی جدید" };

export default function NewReceiptPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ثبت وصولی جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        شما میتوانید اطلاعات وصولی های انجام شده را در اینجا ثبت
                        کنید.
                    </p>
                </div>

                <Suspense fallback={<NewReceiptSkeleton />}>
                    <NewReceiptContent searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
