// app/dashboard/user/invoices/page.jsx
import { almarai, estedad } from "@/app/_fonts/fonts";
import { Suspense } from "react";
import { Fallback } from "@/app/components/Fallback";
import InvoicesSection from "./InvoicesSection";

export const metadata = { title: "فاکتورهای من" };

export default function MyInvoicesPage() {
    // هیچ await در سطح صفحه نیست!
    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                <header className="mb-6">
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        فاکتورهای من
                    </h1>
                    <p
                        className={`${estedad.className} mt-1 text-sm text-night-700/60 dark:text-cream-50/60`}
                    >
                        لیست فاکتورهای صادر شده برای شما
                    </p>
                </header>

                <Suspense
                    fallback={
                        <Fallback
                            variant="invoices"
                            // message="درحال دریافت فاکتورهای شما"
                        />
                    }
                >
                    <InvoicesSection />
                </Suspense>

                <footer className="mt-10 pt-5 border-t border-night-700/10 dark:border-cream-50/10 text-sm text-night-700/60 dark:text-cream-50/50">
                    <p className={`${estedad.className}`}>
                        در صورت وجود هرگونه مغایرت در فاکتورها، با{" "}
                        <strong className="font-bold text-night-900 dark:text-cream-50">
                            پشتیبانی
                        </strong>{" "}
                        در تماس باشید.
                    </p>
                </footer>
            </div>
        </div>
    );
}
