// app/dashboard/proforma/new/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";
import ProformaFormLoader from "./ProformaFormLoader";

export const metadata = { title: "ایجاد پیش‌فاکتور" };

export default function NewProformaPage() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        ایجاد پیش‌فاکتور جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        پیش‌فاکتور باید به یک قرارداد موجود متصل باشد.
                    </p>
                </div>
                <Suspense
                    fallback={
                        <Fallback
                            variant="form"
                            message="در حال آماده‌سازی فرم"
                        />
                    }
                >
                    <ProformaFormLoader />
                </Suspense>
            </div>
        </div>
    );
}
