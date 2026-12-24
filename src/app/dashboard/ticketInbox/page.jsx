// app/dashboard/admin/ticketInbox/page.jsx
import { Suspense } from "react";
import TicketList from "./TicketList";
import TicketFilter from "./TicketFilter";
import { almarai } from "@/app/_fonts/fonts";
import { Fallback } from "@/app/components/Fallback";

export const metadata = { title: "صندوق دریافت" };

export default function AdminTicketInboxPage({ searchParams }) {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6 animate-[fadeInUp_350ms_ease-out]">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        صندوق دریافت
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        تیکت‌های دریافتی از کاربران. با پاسخ دادن، تیکت به صورت
                        خودکار بسته می‌شود.
                    </p>
                </div>

                <TicketFilter />

                <Suspense
                    fallback={
                        <Fallback
                            variant="chat"
                            message="در حال دریافت تیکت‌ها"
                        />
                    }
                >
                    <TicketList searchParams={searchParams} />
                </Suspense>
            </div>
        </div>
    );
}
