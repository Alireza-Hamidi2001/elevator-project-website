// app/dashboard/proforma/page.jsx
import { almarai } from "@/app/_fonts/fonts";
import ExportExcelButtonServer from "@/app/components/ExportExcelButtonServer";
import ListSearch from "@/app/components/ListSearch";
import Link from "next/link";
import { Suspense } from "react";
import ProformaList from "./ProformaList";
import ProformaListSkeleton from "./skeleton/ProformaListSkeleton";

export const metadata = { title: "پیش‌فاکتورها" };

export default function ProformaPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            پیش‌فاکتورها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست پیش‌فاکتورهای صادرشده.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/proforma/new"
                        className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                    >
                        + پیش‌فاکتور جدید
                    </Link>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <ListSearch placeholder="نام مشتری" />
                    <ExportExcelButtonServer
                        href="/api/export/proformas"
                        searchParams={searchParams}
                        paramsKeys={["q", "status"]}
                    />
                </div>

                <Suspense fallback={<ProformaListSkeleton />}>
                    <ProformaList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
