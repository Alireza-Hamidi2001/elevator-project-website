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
    const isBodyValid = body.trim().length >= minLen;
    const canSubmit = isBodyValid && !pending;

    return (
        <form
            action={formAction}
            className="flex flex-col gap-4 bg-amber-800/5 dark:bg-night-800 p-6 rounded-sm border border-amber-800/30 dark:border-night-700"
        >
            {/* امتیاز */}
            <div className="flex flex-col gap-1">
                <label className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50">
                    <FaStar />
                    امتیاز شما (اختیاری)
                </label>

                {/* باکس ستاره‌ها هم‌شکل اینپوت‌ها (همان ring و گوشه‌ها) */}
                <div
                    dir="rtl"
                    className="flex items-center justify-between gap-3 bg-transparent rounded-md px-3 py-2"
                >
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                            const filled = (hover || rating) >= star;
                            return (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    className="rounded outline-none transition-transform duration-150 hover:scale-110 focus-visible:ring-1 focus-visible:ring-blue-500/50"
                                    aria-label={`${star} ستاره`}
                                >
                                    <FaStar
                                        className={`h-6 w-6 transition-colors duration-150 ${
                                            filled
                                                ? "text-amber-400"
                                                : "text-night-700/20 dark:text-cream-50/20"
                                        }`}
                                    />
                                </button>
                            );
                        })}
                    </div>

                    {rating > 0 && (
                        <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                            امتیاز شما&nbsp;
                            <span className="text-amber-400 mx-1">
                                <PersianNumber value={rating} />
                            </span>
                            از <PersianNumber value={5} />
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
                    <LuMessageSquareText />
                    متن نظر
                </label>
                <textarea
                    id="body"
                    name="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={5}
                    maxLength={maxLen}
                    placeholder="تجربه یا نظر خود را با ما به اشتراک بگذارید"
                    className="placeholder:text-sm bg-transparent ring-1 ring-black/20 dark:ring-white/20 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
                />
                <div className="flex justify-between text-xs text-night-700/50 dark:text-cream-50/50">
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

            {/* دکمه ثبت + یادآوری تایید مدیریت */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <button
                    type="submit"
                    disabled={!canSubmit}
                    className={`${
                        pending && "grayscale-100 hover:translate-y-0"
                    } w-fit group inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-800/20 hover:bg-blue-800/25 hover:cursor-pointer rounded-lg text-sm font-medium transition-all border border-blue-300/20 dark:border-blue-300/40 text-blue-600 dark:text-blue-300 whitespace-nowrap ${
                        !isBodyValid
                            ? "opacity-50 cursor-not-allowed hover:bg-blue-800/20"
                            : ""
                    }`}
                >
                    {pending ? (
                        <p className="hover:cursor-not-allowed flex items-center justify-center gap-2 text-[1rem]">
                            <SpinnerMini />
                            در حال ثبت
                        </p>
                    ) : (
                        <p className="flex items-center gap-1 justify-center hover:cursor-pointer text-[1rem]">
                            ثبت نظر
                        </p>
                    )}
                </button>

                <p className="flex items-center gap-1.5 text-xs text-amber-500">
                    <TiWarningOutline className="shrink-0 text-xl text-amber-500" />
                    نظر شما پس از تایید توسط مدیریت نمایش داده می‌شود.
                </p>
            </div>
        </form>
    );
}
