// app/dashboard/user/tickets/TicketForm.jsx
"use client";

import { useState, useActionState, useEffect } from "react";
import SubjectCombobox from "./SubjectCombobox";
import { submitTicketAction } from "./actions";
import { toast } from "@/app/components/toast";
import { LuMessageSquareText } from "react-icons/lu";
import { FaRegMessage } from "react-icons/fa6";
import SpinnerMini from "@/app/components/SpinnerMini";

function TicketFormInner({ onSuccess }) {
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [localCategoryError, setLocalCategoryError] = useState(false); // 👈 state جدید برای خطای محلی

    const [state, formAction, pending] = useActionState(submitTicketAction, {
        ok: null,
        errors: {},
        message: "",
        ts: null,
    });

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
                onSuccess();
            } else {
                toast.error(state.message);
            }
        }
    }, [state.ts, state.ok, state.message, onSuccess]);

    // خطای سمت سرور
    const errors = state.errors || {};

    // 👈 تابع جدید برای مدیریت ارسال فرم
    function handleSubmit(e) {
        // اگر موضوع انتخاب نشده بود، جلوی ارسال را بگیر
        if (!subject) {
            e.preventDefault(); // جلوگیری از ارسال به سرور
            setLocalCategoryError(true);
            toast.error("لطفاً موضوع تیکت را انتخاب کنید.");
            return;
        }

        // اگر موضوع انتخاب شده بود، خطا را پاک کن و اجازه بده فرم ارسال شود
        setLocalCategoryError(false);
    }

    return (
        <form
            action={formAction}
            onSubmit={handleSubmit} // 👈 onSubmit اضافه شد
            className="flex flex-col gap-4 bg-amber-800/5 dark:bg-night-800 p-6 rounded-sm border border-amber-800/30  dark:border-night-700"
        >
            {/* موضوع (همون دسته‌بندی) */}
            <div className="flex flex-col gap-1">
                <label className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50">
                    <LuMessageSquareText />
                    موضوع تیکت
                </label>
                <SubjectCombobox
                    name="category"
                    value={subject}
                    onChange={(val) => {
                        setSubject(val);
                        setLocalCategoryError(false); // 👈 با انتخاب، خطا پاک شود
                    }}
                    // 👈 خطای محلی یا خطای سرور، هرکدام true بود، استایل قرمز بگیرد
                    error={localCategoryError || errors.category}
                />
                {(localCategoryError || errors.category) && (
                    <span className="text-xs text-red-500 dark:text-red-400">
                        {localCategoryError
                            ? "لطفاً موضوع تیکت را انتخاب کنید."
                            : errors.category}
                    </span>
                )}
            </div>

            {/* متن پیام */}
            <div className="flex flex-col gap-1">
                <label
                    htmlFor="message"
                    className="flex items-center gap-1 text-sm font-medium text-night-700 dark:text-cream-50"
                >
                    <FaRegMessage />
                    متن پیام
                </label>
                <textarea
                    id="message"
                    name="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    placeholder="مشکل یا درخواست خود را توضیح دهید"
                    className="placeholder:text-sm bg-transparent ring-1 ring-black/20 dark:ring-white/20 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
                />
                {errors.message && (
                    <span className="text-xs text-red-500 dark:text-red-400">
                        {errors.message}
                    </span>
                )}
            </div>

            <button
                type="submit"
                disabled={pending}
                className={`${
                    pending && "grayscale-100 hover:translate-y-0"
                } w-fit group inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-800/20 hover:bg-blue-800/25 hover:cursor-pointer rounded-lg text-sm font-medium transition-all border border-blue-300/20 dark:border-blue-300/40 text-blue-600 dark:text-blue-300 whitespace-nowrap`}
            >
                {pending ? (
                    <p className="hover:cursor-not-allowed flex items-center justify-center gap-2 text-[1rem]">
                        <SpinnerMini />
                        در حال ثبت
                    </p>
                ) : (
                    <p className="flex items-center gap-1 justify-center hover:cursor-pointer text-[1rem]">
                        ثبت درخواست
                    </p>
                )}
            </button>
        </form>
    );
}

export default function TicketForm() {
    const [formKey, setFormKey] = useState(0);
    return (
        <TicketFormInner
            key={formKey}
            onSuccess={() => setFormKey((prev) => prev + 1)}
        />
    );
}
