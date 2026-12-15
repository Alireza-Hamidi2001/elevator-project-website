// app/dashboard/admin/ticketInbox/ReplyModal.jsx
"use client";

import { useState, useActionState, useEffect } from "react";
import { createPortal } from "react-dom";
import { LuX, LuSend } from "react-icons/lu";
import { replyToTicketAction } from "./actions";
import { toast } from "@/app/components/toast";
import SpinnerMini from "@/app/components/SpinnerMini";
import { useRouter } from "next/navigation";
import { almarai } from "@/app/_fonts/fonts";
import { FaRegMessage } from "react-icons/fa6";

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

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
                router.refresh();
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

            <div className="relative w-full max-w-lg bg-white dark:bg-night-800 rounded-2xl shadow-xl border-b border-night-700/30 p-4 dark:border-cream-50/10 animate-[popIn_200ms_ease-out]">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="بستن"
                    className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-cream-50/70 dark:hover:text-red-400`}
                >
                    <LuX className="h-4 w-4" />
                </button>

                <h2
                    className={`${almarai.className} border-b border-night-700/10 pb-5 dark:border-cream-50/10 text-2xl font-semibold text-night-900 dark:text-cream-50`}
                >
                    پاسخ به تیکت
                </h2>

                <div className="mb-4 p-3 bg-amber-800/5 dark:bg-night-900 rounded-lg text-sm text-night-700/70 dark:text-cream-50/60 border border-amber-800/30 dark:border-night-700">
                    <p className="font-medium text-night-900 dark:text-cream-50 mb-1">
                        &bull; {ticket.subject}
                    </p>
                    <p className="flex items-center gap-1 line-clamp-2 bg-white dark:bg-night-800 border dark:border-night-700/70 border-amber-800/30 p-2 rounded-xl">
                        <FaRegMessage />
                        {ticket.message}
                    </p>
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
                        placeholder="پاسخ خود را بنویسید"
                        className="w-full bg-amber-800/5 dark:bg-night-900 text-sm text-night-700/70 dark:text-cream-50/60 border border-amber-800/30 dark:border-night-700/60 focus:border-amber-800/50 dark:focus:border-night-700 rounded-md px-3 py-2 outline-none resize-none"
                    />
                    <button
                        type="submit"
                        disabled={pending}
                        className={`px-4 py-1.5 rounded-sm text-xs sm:text-sm font-medium text-blue-500 border border-blue-600/30 bg-blue-600/15 shadow-sm hover:-translate-y-0.5 ${
                            pending && "grayscale-100 hover:translate-y-0"
                        } transition-all duration-200`}
                    >
                        {pending ? (
                            <p className="hover:cursor-not-allowed flex items-center justify-center gap-2 text-[1rem]">
                                <SpinnerMini />
                                درحال ارسال
                            </p>
                        ) : (
                            <p className="flex items-center gap-1 justify-center hover:cursor-pointer text-[1rem]">
                                ارسال پاسخ و بستن تیکت
                            </p>
                        )}
                    </button>
                </form>
            </div>
        </div>,
        document.body,
    );
}
