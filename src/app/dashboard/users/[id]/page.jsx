// app/dashboard/users/[id]/page.jsx
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import UserInfo from "./UserInfo";
import UserFinancialSummary from "./UserFinancialSummary";
import UserContracts from "./UserContracts";
import UserProformas from "./UserProformas";
import { FaArrowRight } from "react-icons/fa";

export const metadata = { title: "جزئیات کاربر" };

export default async function UserDetailPage({ params }) {
    const { id } = await params;

    const profile = await getCurrentProfile();
    if (!profile || !["admin", "CommercialSpecialist"].includes(profile.role)) {
        notFound();
    }

    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                        >
                            جزئیات کاربر
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            اطلاعات، قراردادها، پیش‌فاکتورها و وضعیت مالی کاربر.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/users"
                        className="inline-flex items-center gap-2 rounded-sm border border-night-700/10 bg-night-700/5 px-3 py-1.5 text-sm text-night-700 transition-colors hover:bg-night-700/10 dark:border-cream-50/10 dark:bg-cream-50/5 dark:text-cream-50 dark:hover:bg-cream-50/10"
                    >
                        <FaArrowRight className="h-3 w-3" />
                        بازگشت
                    </Link>
                </div>

                <Suspense
                    fallback={
                        <Fallback message="در حال دریافت اطلاعات کاربر" />
                    }
                >
                    <UserInfo userId={id} />
                </Suspense>

                <Suspense fallback={<Fallback variant="cards" />}>
                    <UserFinancialSummary userId={id} />
                </Suspense>

                <Suspense
                    fallback={<Fallback message="در حال دریافت قراردادها" />}
                >
                    <UserContracts
                        userId={id}
                        viewerRole={profile.role}
                    />
                </Suspense>

                <Suspense
                    fallback={<Fallback message="در حال دریافت پیش‌فاکتورها" />}
                >
                    <UserProformas
                        userId={id}
                        viewerRole={profile.role}
                    />
                </Suspense>
            </div>
        </div>
    );
}
