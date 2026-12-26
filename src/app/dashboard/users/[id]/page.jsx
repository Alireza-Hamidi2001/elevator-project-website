// app/dashboard/users/[id]/page.jsx
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { almarai } from "@/app/_fonts/fonts";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import UserInfo from "./UserInfo";
import UserFinancialSummary from "./UserFinancialSummary";
import UserContracts from "./UserContracts";
import UserInfoSkeleton from "./skeleton/UserInfoSkeleton";
import UserFinancialSummarySkeleton from "./skeleton/UserFinancialSummarySkeleton";
import UserContractsSkeleton from "./skeleton/UserContractsSkeleton";
import { FaArrowRight } from "react-icons/fa";

export const metadata = { title: "جزئیات کاربر" };

export default async function UserDetailPage({ params }) {
    // params و پروفایل (cache شده) هم‌زمان
    const [{ id }, profile] = await Promise.all([params, getCurrentProfile()]);

    if (!profile || !["admin", "CommercialSpecialist"].includes(profile.role)) {
        notFound();
    }

    return (
        <div className="h-[calc(100dvh-4rem)] overflow-y-auto bg-cream-50/50 px-3 py-4 dark:bg-night-900 sm:px-6 sm:py-6">
            <div className="mx-auto max-w-5xl space-y-6">
                {/* هدر صفحه */}
                <header className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h1
                            className={`${almarai.className} text-lg font-bold text-night-900 dark:text-cream-50 sm:text-2xl`}
                        >
                            جزئیات کاربر
                        </h1>
                        <p className="mt-1 text-xs leading-6 text-night-700/60 dark:text-cream-50/60 sm:text-sm">
                            اطلاعات، قراردادها، پیش‌فاکتورها و وضعیت مالی کاربر
                        </p>
                    </div>
                    <Link
                        href="/dashboard/users"
                        aria-label="بازگشت به لیست کاربران"
                        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-night-700/10 bg-white px-3 text-sm text-night-700 outline-none transition-colors hover:bg-night-700/5 focus-visible:ring-4 focus-visible:ring-blue-500/20 dark:border-cream-50/10 dark:bg-night-800 dark:text-cream-50 dark:hover:bg-cream-50/10"
                    >
                        <FaArrowRight className="h-3 w-3" />
                        <span className="hidden sm:inline">بازگشت</span>
                    </Link>
                </header>

                {/* هر بخش جداگانه stream می‌شود — fallback اختصاصی */}
                <Suspense fallback={<UserInfoSkeleton />}>
                    <UserInfo userId={id} />
                </Suspense>
                <Suspense fallback={<UserFinancialSummarySkeleton />}>
                    <UserFinancialSummary userId={id} />
                </Suspense>
                <Suspense fallback={<UserContractsSkeleton />}>
                    <UserContracts
                        userId={id}
                        viewerRole={profile.role}
                    />
                </Suspense>
            </div>
        </div>
    );
}
