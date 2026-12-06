// app/dashboard/user/review/new/ReviewForm.jsx
"use client";

import PersianNumber from "@/app/components/PersianNumber";
import SpinnerMini from "@/app/components/SpinnerMini";
import { toast } from "@/app/components/toast";
import { useActionState, useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { LuMessageSquareText } from "react-icons/lu";
import { TiWarningOutline } from "react-icons/ti";
import { submitReviewAction } from "./../actions";

export default function ReviewForm() {
    const [formKey, setFormKey] = useState(0);

    return (
        <ReviewFormInner
            key={formKey}
            onSuccess={() => setFormKey((prev) => prev + 1)}
        />
    );
}

function ReviewFormInner({ onSuccess }) {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [body, setBody] = useState("");

    const [state, formAction, pending] = useActionState(submitReviewAction, {
        ok: null,
        message: "",
    });

    useEffect(() => {
        if (state.message) {
            if (state.ok) {
                toast.success(state.message);
                onSuccess();
            } else {
                toast.error(state.message);
            }
        }
    }, [state.ts, state.ok, state.message, onSuccess]);

    const maxLen = 2000;
    const minLen = 10;
    // 👈 شرط اصلی: متن باید حداقل ۱۰ کاراکتر باشد
    const isBodyValid = body.trim().length >= minLen;
    const canSubmit = isBodyValid && !pending;

    return (
        <form
            action={formAction}
            className="flex flex-col gap-4 bg-white dark:bg-night-800 p-6 rounded-xl border border-cream-200 dark:border-night-700"
        >
            {/* امتیاز */}
            <div className="flex flex-col gap-2">
                <label className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50">
                    <FaStar /> امتیاز شما (اختیاری)
                </label>
                <div
                    className="flex items-center gap-1 my-4"
                    dir="rtl"
                >
                    {[1, 2, 3, 4, 5].map((star) => {
                        const filled = (hover || rating) >= star;
                        return (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHover(star)}
                                onMouseLeave={() => setHover(0)}
                                className="transition-transform duration-150 hover:scale-110"
                                aria-label={`${star} ستاره`}
                            >
                                <FaStar
                                    className={`w-7 h-7 transition-colors duration-150 ${
                                        filled
                                            ? "text-amber-400"
                                            : "text-night-700/20 dark:text-cream-50/20"
                                    }`}
                                />
                            </button>
                        );
                    })}
                    {rating > 0 && (
                        <span className="text-xs text-night-700/60 dark:text-cream-50/60 mr-2">
                            امتیاز شما&nbsp;
                            <PersianNumber value={rating} /> از{" "}
                            <PersianNumber value={5} />
                        </span>
                    )}
                </div>
                <input
                    type="hidden"
                    name="rating"
                    value={rating || ""}
                />
            </div>

            {/* متن نظر */}
            <div className="flex flex-col gap-1">
                <label
                    htmlFor="body"
                    className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50"
                >
                    <LuMessageSquareText /> متن نظر
                </label>
                <textarea
                    id="body"
                    name="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={6}
                    maxLength={maxLen}
                    placeholder="تجربه یا نظر خود را با ما به اشتراک بگذارید"
                    className="bg-transparent transition-all duration-300 border border-night-700/10 dark:border-cream-50/10 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-night-700/50 dark:focus:ring-cream-50/30 resize-none text-night-700 dark:text-cream-50 placeholder:text-sm"
                />
                <div className="flex justify-between text-xs text-night-700/50 dark:text-cream-50/50">
                    {/* 👈 راهنمای حداقل ۱۰ کاراکتر */}
                    <span className="flex items-center gap-1">
                        &bull; حداقل ۱۰ کاراکتر
                        {!isBodyValid && body.length > 0 && (
                            <span className="text-amber-500">
                                (
                                <PersianNumber
                                    value={minLen - body.trim().length}
                                />{" "}
                                کاراکتر دیگر)
                            </span>
                        )}
                    </span>
                    <span dir="ltr">
                        <PersianNumber value={body.length} /> /{" "}
                        <PersianNumber value={maxLen} />
                    </span>
                </div>
            </div>

            {/* 👈 دکمه ثبت: وقتی متن کمتر از ۱۰ کاراکتر است، کم‌رنگ و غیرفعال می‌شود */}
            <button
                type="submit"
                disabled={!canSubmit}
                className={`w-fit group inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border whitespace-nowrap
                    ${
                        !isBodyValid
                            ? "opacity-50 cursor-not-allowed bg-night-700/5 border-night-700/20 text-night-700/50 dark:bg-cream-50/5 dark:border-cream-50/20 dark:text-cream-50/50"
                            : "bg-blue-800/20 hover:bg-blue-800/25 hover:cursor-pointer border-blue-300/20 dark:border-blue-300/40 text-blue-600 dark:text-blue-300"
                    }
                    ${pending && "grayscale-100 hover:translate-y-0"}
                `}
            >
                {pending ? (
                    <p className="flex items-center justify-center gap-2 text-[1rem]">
                        <SpinnerMini />
                        در حال ثبت
                    </p>
                ) : (
                    <p className="flex items-center gap-1 justify-center text-[1rem]">
                        ثبت نظر
                    </p>
                )}
            </button>

            <p className="flex items-center gap-2 justify-center text-xs text-amber-500 text-center">
                <TiWarningOutline className="text-xl text-amber-500" />
                نظر شما پس از تایید توسط مدیریت نمایش داده می‌شود.
            </p>
        </form>
    );
}
