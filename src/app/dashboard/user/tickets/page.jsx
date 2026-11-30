// app/dashboard/user/tickets/page.jsx
import { almarai } from "@/app/_fonts/fonts";
import TicketForm from "./TicketForm";

export const metadata = { title: "ارتباط با پشتیبانی" };

export default function UserTicketsPage() {
    return (
        <div className="p-6 text-night-700 dark:text-cream-50 min-h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <header className="mb-6">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ارتباط با پشتیبانی
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        شرکت درخشان آبادیس آسانبر
                    </p>
                </div>
            </header>
            <TicketForm />
        </div>
    );
}
