// app/dashboard/admin/users/(main)/page.jsx
import { Suspense } from "react";
import { almarai, estedad } from "@/app/_fonts/fonts";
import { parseContractFilter } from "@/_lib/contractFilter";
import UserContractFilter from "../UserContractFilter";
import UserList from "../UserList";
import UserlistSkeleton from "./UserlistSkeleton";

export const metadata = { title: "مدیریت کاربران" };

export default async function AdminUsersPage({ searchParams }) {
    const params = await searchParams;
    // با تغییر فیلتر یا صفحه، اسکلتون بلافاصله نمایش داده می‌شود
    const listKey = `${parseContractFilter(params?.contract) ?? "all"}-${
        params?.page ?? 1
    }`;

    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out] animate-[fadeInUp_350ms_ease-out]">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        مدیریت کاربران
                    </h1>
                    <p
                        className={`${estedad.className} mt-1 text-sm text-night-700/60 dark:text-cream-50/60`}
                    >
                        مشاهده لیست کاربران، بررسی اطلاعات و کنترل وضعیت دسترسی
                        آن‌ها.
                    </p>
                </div>

                <UserContractFilter />
                <Suspense
                    key={listKey}
                    fallback={<UserlistSkeleton />}
                >
                    <UserList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
