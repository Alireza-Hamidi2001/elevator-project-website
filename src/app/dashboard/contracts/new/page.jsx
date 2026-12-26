// app/dashboard/contracts/new/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import ContractFormLoader from "./ContractFormLoader";
import ContractFormSkeleton from "./skeleton/ContractFormSkeleton";

export const metadata = { title: "ایجاد قرارداد" };

export default function NewContractPage() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold`}
                    >
                        ایجاد قرارداد جدید
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        اطلاعات قرارداد و تجهیزات را وارد کنید.
                    </p>
                </div>

                <Suspense fallback={<ContractFormSkeleton />}>
                    <ContractFormLoader />
                </Suspense>
            </div>
        </div>
    );
}
