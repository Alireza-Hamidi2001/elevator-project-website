import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";
import ListSearch from "@/app/components/ListSearch";
import ExportExcelButtonServer from "@/app/components/ExportExcelButtonServer";
import ReceiptList from "../ReceiptList";

export const metadata = { title: "وصولی‌ها" };

export default function ReceiptsPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            وصولی‌ها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست وصولی‌های ثبت‌شده.
                        </p>
                    </div>
                    <a
                        href="/dashboard/receipts/new"
                        className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                    >
                        + ثبت وصولی
                    </a>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <ListSearch placeholder="جستجو بر اساس نام مشتری، شماره قرارداد یا توضیحات..." />
                    <ExportExcelButtonServer
                        href="/api/export/receipts"
                        searchParams={searchParams}
                        paramsKeys={["q", "method", "contract"]}
                    />
                </div>

                <Suspense
                    fallback={<Fallback message="در حال دریافت وصولی‌ها" />}
                >
                    <ReceiptList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
