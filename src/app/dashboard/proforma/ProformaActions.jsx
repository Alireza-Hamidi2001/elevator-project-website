// app/dashboard/proforma/ProformaActions.jsx
"use client";

import { useState, useTransition } from "react";
import { updateProformaStatus } from "./actions";
import { FaCheck, FaTimes, FaUndo, FaBan } from "react-icons/fa";

/**
 * دکمه‌های تایید/رد/ابطال پیش‌فاکتور
 * props:
 *  - proformaId
 *  - currentStatus: "pending" | "approved" | "rejected" | "cancelled"
 *  - viewerRole: "admin" | "CommercialSpecialist" | "user"
 *  - isOwner: boolean
 */
export default function ProformaActions({
    proformaId,
    currentStatus,
    viewerRole,
    isOwner = false,
}) {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState(null);

    const run = (newStatus) => {
        setError(null);
        startTransition(async () => {
            const res = await updateProformaStatus(proformaId, newStatus);
            if (!res.ok) setError(res.error || "خطا");
        });
    };

    const buttons = [];

    if (viewerRole === "admin") {
        if (currentStatus !== "approved") {
            buttons.push({
                label: "تایید",
                status: "approved",
                icon: <FaCheck className="text-xs" />,
                cls: "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25",
            });
        }
        if (currentStatus !== "rejected") {
            buttons.push({
                label: "رد",
                status: "rejected",
                icon: <FaTimes className="text-xs" />,
                cls: "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25",
            });
        }
        if (currentStatus !== "cancelled") {
            buttons.push({
                label: "ابطال",
                status: "cancelled",
                icon: <FaBan className="text-xs" />,
                cls: "border-slate-500/40 bg-slate-500/10 text-slate-700 dark:text-slate-300 hover:bg-slate-500/20",
            });
        }
        if (currentStatus !== "pending") {
            buttons.push({
                label: "بازگشت به در انتظار",
                status: "pending",
                icon: <FaUndo className="text-xs" />,
                cls: "border-amber-600/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25",
            });
        }
    } else if (viewerRole === "CommercialSpecialist") {
        if (currentStatus === "pending") {
            buttons.push({
                label: "تایید",
                status: "approved",
                icon: <FaCheck className="text-xs" />,
                cls: "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25",
            });
            buttons.push({
                label: "رد",
                status: "rejected",
                icon: <FaTimes className="text-xs" />,
                cls: "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25",
            });
        }
    } else if (isOwner && currentStatus === "pending") {
        buttons.push({
            label: "تایید",
            status: "approved",
            icon: <FaCheck className="text-xs" />,
            cls: "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25",
        });
        buttons.push({
            label: "رد",
            status: "rejected",
            icon: <FaTimes className="text-xs" />,
            cls: "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25",
        });
    }

    if (buttons.length === 0) return null;

    return (
        <div className="flex flex-col items-center sm:items-start gap-2">
            <div className="flex flex-wrap justify-between  gap-2">
                {buttons.map((b) => (
                    <button
                        key={b.status}
                        type="button"
                        disabled={pending}
                        onClick={() => run(b.status)}
                        className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-[0.5rem] sm:text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${b.cls}`}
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
