// app/dashboard/admin/users/useDeleteUser.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { deleteUserAction } from "./actions";
import { toast } from "@/app/components/toast";

// بیرون از کامپوننت تا هر رندر دوباره ساخته نشه
export const REQUIRED_CONFIRM_TEXT = "حذف";

/**
 * @param {{ id: string|number, first_name?: string, last_name?: string }} user
 * @param {boolean} open
 * @param {() => void} onClose
 */
export function useDeleteUser(user, open, onClose) {
    const [confirmText, setConfirmText] = useState("");
    const [pending, setPending] = useState(false);

    const isConfirmed = confirmText === REQUIRED_CONFIRM_TEXT;

    // ریست وقتی مودال بسته می‌شه
    useEffect(() => {
        if (!open) setConfirmText("");
    }, [open]);

    const handleDelete = useCallback(async () => {
        if (!isConfirmed || pending) return;

        setPending(true);
        try {
            const res = await deleteUserAction(user.id);

            if (res?.error) {
                toast.error(res.error);
                return;
            }

            toast.success("کاربر با موفقیت حذف شد.");
            onClose();
        } catch (err) {
            // خطای غیرمنتظره (network / throw از action)
            toast.error("خطایی رخ داد. لطفاً دوباره تلاش کنید.");
            console.error("[useDeleteUser] deleteUserAction failed:", err);
        } finally {
            setPending(false);
        }
    }, [isConfirmed, pending, user.id, onClose]);

    return {
        confirmText,
        setConfirmText,
        pending,
        isConfirmed,
        handleDelete,
        requiredText: REQUIRED_CONFIRM_TEXT,
    };
}
