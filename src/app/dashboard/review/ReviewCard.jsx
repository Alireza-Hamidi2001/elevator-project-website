// app/dashboard/user/review/ReviewCard.jsx
"use client";

import { useState } from "react";
import { FaRegStar, FaStar, FaChevronDown } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";

function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

const STATUS_CONFIG = {
    pending: {
        label: "در انتظار تایید",
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-50 dark:bg-amber-900/20",
        border: "border border-amber-600/30 dark:border-amber-400/30",
    },
    approved: {
        label: "تایید شده",
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-50 dark:bg-emerald-900/20",
        border: "border border-emerald-600/30 dark:border-emerald-400/30",
    },
    rejected: {
        label: "رد شده",
        color: "text-red-600 dark:text-red-400",
        bg: "bg-red-50 dark:bg-red-900/20",
        border: "border border-red-600/30 dark:border-red-400/30",
    },
};

export default function ReviewCard({ review }) {
    const [isOpen, setIsOpen] = useState(false);

    const status = STATUS_CONFIG[review.status] || STATUS_CONFIG.pending;

    return (
        <div
            className={`overflow-hidden rounded-sm border border-night-700/10 bg-white shadow-sm transition-colors duration-300 dark:border-cream-50/10 dark:bg-night-800 ${
                isOpen ? "border-amber-800/30 dark:border-night-700" : ""
            }`}
        >
            {/* ───── هدر (کلیک‌پذیر) ───── */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/60"
            >
                <div className="flex items-center gap-2">
                    <span
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${status.border} ${status.bg} ${status.color}`}
                    >
                        {status.label}
                    </span>
                    {review.rating && (
                        <span
                            className="flex items-center gap-1"
                            dir="ltr"
                        >
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star}>
                                    {review.rating >= star ? (
                                        <FaStar className="h-3.5 w-3.5 text-amber-400" />
                                    ) : (
                                        <FaRegStar className="h-3.5 w-3.5 text-night-700/20 dark:text-cream-50/20" />
                                    )}
                                </span>
                            ))}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                        {formatDate(review.created_at)}
                    </span>
                    <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full border border-amber-800/30 bg-amber-800/10 text-night-700/70 transition-transform duration-300 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/70 ${
                            isOpen ? "rotate-180" : ""
                        }`}
                    >
                        <FaChevronDown className="h-3.5 w-3.5" />
                    </span>
                </div>
            </button>

            {/* ───── بخش بازشونده (با انیمیشن نرم) ───── */}
            <div
                className={`grid transition-all duration-300 ease-out ${
                    isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                }`}
            >
                <div className="overflow-hidden">
                    <div className="border-t border-night-700/10 px-5 py-4 dark:border-cream-50/10">
                        <p
                            className={`text-sm leading-7 text-night-700 whitespace-pre-wrap dark:text-cream-50/90 ${estedad.className}`}
                        >
                            {review.body}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
