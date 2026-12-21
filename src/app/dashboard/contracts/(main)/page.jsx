// app/dashboard/contracts/page.jsx
import { Suspense } from "react";
import Link from "next/link";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";
import ListSearch from "@/app/components/ListSearch";
import ExportExcelButton from "@/app/components/ExportExcelButton";
import ContractList from "../ContractList";

export const metadata = { title: "قراردادها" };

export default function ContractsPage({ searchParams }) {
    const resolvedParams =
        searchParams instanceof Promise ? null : searchParams;

    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            قراردادها
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            لیست قراردادهای ثبت‌شده.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/contracts/new"
                        className="rounded-sm border border-blue-600/30 bg-blue-600/15 px-4 py-1.5 text-sm font-medium text-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                    >
                        + قرارداد جدید
                    </Link>
                </div>

                {/* سرچ + خروجی اکسل */}
                <div className="flex justify-between items-center gap-3">
                    <ListSearch placeholder="جستجو بر اساس نام مشتری، شماره قرارداد، تلفن یا کد ملی..." />
                    <ExportExcelButton
                        href="/api/export/contracts"
                        params={{
                            q: resolvedParams?.q,
                            status: resolvedParams?.status,
                        }}
                    />
                </div>

                <Suspense
                    fallback={<Fallback message="در حال دریافت قراردادها" />}
                >
                    <ContractList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
