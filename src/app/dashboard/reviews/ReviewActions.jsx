// app/dashboard/admin/reviews/ReviewActions.jsx
"use client";

import { useState } from "react";
import { updateReviewStatusAction } from "./actions";
import { toast } from "@/app/components/toast";
import { FaCheck, FaTimes } from "react-icons/fa";

export default function ReviewActions({ reviewId, currentStatus }) {
    const [pending, setPending] = useState(false);

    async function handleUpdate(status) {
        setPending(true);
        const res = await updateReviewStatusAction(reviewId, status);
        setPending(false);

        if (res?.error) {
            toast.error(res.error);
        } else {
            toast.success(
                status === "approved"
                    ? "نظر با موفقیت تایید شد."
                    : "نظر با موفقیت رد شد.",
            );
        }
    }

    if (currentStatus === "approved") {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white bg-emerald-400 dark:bg-emerald-500 px-2 py-1 rounded-sm">
                <FaCheck className="text-white" /> تایید شده
            </span>
        );
    }

    if (currentStatus === "rejected") {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white bg-red-500 dark:bg-red-500 px-2 py-1 rounded-sm">
                <FaTimes className="text-white" /> رد شده
            </span>
        );
    }

    // وضعیت pending
    return (
        <div className="flex items-center gap-2">
            <button
                onClick={() => handleUpdate("approved")}
                disabled={pending}
                className={`flex items-center gap-1 hover:cursor-pointer px-4 py-1.5 rounded-sm text-xs sm:text-sm font-medium text-blue-500 dark:text-blue-400 border border-blue-600/30 bg-blue-600/15 shadow-sm hover:-translate-y-0.5 ${
                    pending && "grayscale-100 hover:translate-y-0"
                } transition-all duration-200`}
            >
                <FaCheck /> تایید
            </button>
            <button
                onClick={() => handleUpdate("rejected")}
                disabled={pending}
                className={`flex items-center gap-1 hover:cursor-pointer px-4 py-1.5 rounded-sm text-xs sm:text-sm font-medium text-red-500 dark:text-red-400 border border-red-600/30 bg-red-600/15 shadow-sm hover:-translate-y-0.5 ${
                    pending && "grayscale-100 hover:translate-y-0"
                } transition-all duration-200`}
            >
                <FaTimes /> رد
            </button>
        </div>
    );
}
