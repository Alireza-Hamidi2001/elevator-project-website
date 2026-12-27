// app/dashboard/proforma/new/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import ProformaFormLoader from "./ProformaFormLoader";
import ProformaFormSkeleton from "./skeleton/ProformaFormSkeleton";

export const metadata = { title: "ایجاد پیش‌فاکتور" };

export default function NewProformaPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 sm:overflow-auto sm:h-[calc(100dvh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        ایجاد پیش‌فاکتور جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        پیش‌فاکتور می‌تواند به یک قرارداد متصل باشد یا به‌صورت
                        آزاد (بدون قرارداد) ثبت شود.
                    </p>
                </div>

                <Suspense fallback={<ProformaFormSkeleton />}>
                    <ProformaFormLoader searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
