// app/dashboard/receipts/loading.jsx
import { almarai } from "@/app/_fonts/fonts";
import ReceiptListSkeleton from "../ReceiptListSkeleton";

// هدر واقعی صفحه + اسکلت لیست (متن‌ها ثابت‌اند، پس نیازی به اسکلت ندارند)
export default function Loading() {
    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        لیست وصولی ها
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        شما میتوانید لیست تمام وصولی ها و اطلاعات مربوط به آنها
                        را ملاحظه کنید.
                    </p>
                </div>
                <ReceiptListSkeleton />
            </div>
        </div>
    );
}
