// app/dashboard/admin/ticketInbox/ReplyModal.jsx
"use client";

import { useState, useActionState, useEffect } from "react";
import { createPortal } from "react-dom";
import { LuX, LuSend } from "react-icons/lu";
import { replyToTicketAction } from "./actions";
import { toast } from "@/app/components/toast";
import SpinnerMini from "@/app/components/SpinnerMini";
import { useRouter } from "next/navigation";

export default function ReplyModal({ ticket, open, onClose }) {
    const [message, setMessage] = useState("");
    const router = useRouter();

    const [state, formAction, pending] = useActionState(replyToTicketAction, {
        ok: null,
        message: "",
        ts: null,
    });

    useEffect(() => {
        if (state.message && state.ts) {
            if (state.ok) {
                toast.success(state.message);
                onClose();
                router.refresh(); // آپدیت فوری لیست تیکت‌ها
            } else {
                toast.error(state.message);
            }
        }
    }, [state.ts, state.ok, state.message, onClose, router]);

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            dir="rtl"
        >
            <div
                onClick={onClose}
                className="absolute inset-0 bg-night-950/40 backdrop-blur-md"
            />

            <div className="relative w-full max-w-lg bg-white dark:bg-night-800 rounded-2xl shadow-xl border border-night-700/10 dark:border-cream-50/10 p-6 animate-[popIn_200ms_ease-out]">
                <button
                    onClick={onClose}
                    className="absolute top-4 left-4 text-night-700/50 hover:text-night-700 dark:text-cream-50/50 dark:hover:text-cream-50"
                >
                    <LuX className="w-5 h-5" />
                </button>

                <h3 className="text-lg font-bold text-night-900 dark:text-cream-50 mb-4">
                    پاسخ به تیکت
                </h3>

                <div className="mb-4 p-3 bg-amber-800/5 dark:bg-night-900 rounded-lg text-sm text-night-700/70 dark:text-cream-50/60 border border-amber-800/30 dark:border-night-700">
                    <p className="font-medium text-night-900 dark:text-cream-50 mb-1">
                        {ticket.subject}
                    </p>
                    <p className="line-clamp-2">{ticket.message}</p>
                </div>

                <form
                    action={formAction}
                    className="flex flex-col gap-4"
                >
                    <input
                        type="hidden"
                        name="ticketId"
                        value={ticket.id}
                    />
                    <textarea
                        name="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={5}
                        placeholder="پاسخ خود را بنویسید..."
                        className="w-full bg-amber-800/5 dark:bg-night-900  dark:border-night-700  text-sm text-night-700/70 dark:text-cream-50/60 border border-amber-800/30 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-amber-800/60 resize-none"
                    />
                    <button
                        type="submit"
                        disabled={pending}
                        className="px-4 self-end mt-2 bg-blue-600/20 text-blue-700 border border-blue-600 disabled:bg-blue-600/10 disabled:cursor-not-allowed hover:bg-blue-600/25 disabled:opacity-60 text-sm rounded-lg py-3 hover:cursor-pointer shadow-md shadow-blue-500/20 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                    >
                        {pending ? (
                            <p className="flex items-center gap-2">
                                <SpinnerMini />
                                درحال ارسال
                            </p>
                        ) : (
                            <p className="flex items-center gap-2">
                                <LuSend /> ارسال پاسخ و بستن تیکت
                            </p>
                        )}
                    </button>
                </form>
            </div>
        </div>,
        document.body,
    );
}
