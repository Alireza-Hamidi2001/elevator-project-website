// app/dashboard/user/review/new/page.jsx
import { Suspense } from "react";
import { almarai } from "@/app/_fonts/fonts";
import ReviewForm from "./ReviewForm";
import ReviewFormSkeleton from "./skeleton/ReviewFormSkeleton";

export const metadata = { title: "ثبت نظر" };

export default function ReviewPage() {
    return (
        <div className="py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 sm:overflow-auto sm:h-[calc(100dvh-4rem)] bg-white dark:bg-night-900 rounded-xl">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="mb-6">
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ثبت نظر{" "}
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        نظر یا تجربه‌ی خود را با ما به اشتراک بگذارید. نظر شما
                        پس از تایید مدیریت در سایت نمایش داده می‌شود.
                    </p>
                </div>

                <Suspense fallback={<ReviewFormSkeleton />}>
                    <ReviewForm />
                </Suspense>
            </div>
        </div>
    );
}
