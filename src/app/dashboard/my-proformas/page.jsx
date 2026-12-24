// app/dashboard/my-proformas/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";
import MyProformaList from "./MyProformaList";

export const metadata = { title: "پیش‌فاکتورهای من" };

export default function MyProformasPage() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        پیش‌فاکتورهای من
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        پیش‌فاکتورهای صادرشده برای شما. لطفاً بررسی و تایید یا
                        رد کنید.
                    </p>
                </div>
                <Suspense
                    fallback={<Fallback message="در حال دریافت پیش‌فاکتورها" />}
                >
                    <MyProformaList />
                </Suspense>
            </div>
        </div>
    );
}
