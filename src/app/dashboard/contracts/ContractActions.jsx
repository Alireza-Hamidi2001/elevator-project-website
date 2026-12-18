// app/dashboard/contracts/ContractActions.jsx
"use client";

import { useState, useTransition } from "react";
import { updateContractStatus } from "./actions";
import { FaCheck, FaTimes, FaUndo } from "react-icons/fa";

/**
 * دکمه‌های تایید/ابطال/بازگشت برای قرارداد
 * فقط برای admin و CommercialSpecialist نمایش داده می‌شه.
 * کاربر عادی هیچ دکمه‌ای نمی‌بیند.
 */
export default function ContractActions({
    contractId,
    currentStatus,
    viewerRole,
}) {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState(null);

    // کاربر عادی — هیچ دکمه‌ای
    if (viewerRole === "user") return null;

    const run = (newStatus) => {
        setError(null);
        startTransition(async () => {
            const res = await updateContractStatus(contractId, newStatus);
            if (!res.ok) setError(res.error || "خطا");
        });
    };

    const buttons = [];

    if (viewerRole === "admin") {
        if (currentStatus !== "active") {
            buttons.push({
                label: "تایید قرارداد",
                status: "active",
                icon: <FaCheck className="text-xs" />,
                cls: "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25",
            });
        }
        if (currentStatus !== "cancelled") {
            buttons.push({
                label: "ابطال قرارداد",
                status: "cancelled",
                icon: <FaTimes className="text-xs" />,
                cls: "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25",
            });
        }
        if (currentStatus !== "draft") {
            buttons.push({
                label: "بازگشت به پیش‌نویس",
                status: "draft",
                icon: <FaUndo className="text-xs" />,
                cls: "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300 hover:bg-slate-500/20",
            });
        }
    } else if (viewerRole === "CommercialSpecialist") {
        if (currentStatus === "draft") {
            buttons.push({
                label: "تایید",
                status: "active",
                icon: <FaCheck className="text-xs" />,
                cls: "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25",
            });
            buttons.push({
                label: "ابطال",
                status: "cancelled",
                icon: <FaTimes className="text-xs" />,
                cls: "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25",
            });
        }
    }

    if (buttons.length === 0) return null;

    return (
        <div className="flex flex-col items-center sm:items-start gap-2">
            <div className="flex flex-wrap gap-2">
                {buttons.map((b) => (
                    <button
                        key={b.status}
                        type="button"
                        disabled={pending}
                        onClick={() => run(b.status)}
                        className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-sm border px-2 sm:px-3 py-1 sm:py1.5 text-[0.6rem] sm:text-xs sm:font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${b.cls}`}
                    >
                        {b.icon}
                        {b.label}
                    </button>
                ))}
            </div>
            {error && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
