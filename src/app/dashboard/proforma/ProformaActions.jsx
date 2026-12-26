// app/dashboard/proforma/ProformaActions.jsx
"use client";

import { useState, useTransition } from "react";
import { updateProformaStatus } from "./actions";
import { FaCheck, FaTimes, FaUndo, FaBan } from "react-icons/fa";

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
                icon: <FaCheck className="text-emerald-500 text-sm" />,
                cls: "hover:bg-emerald-500/25",
            });
        }
        if (currentStatus !== "rejected") {
            buttons.push({
                label: "رد",
                status: "rejected",
                icon: <FaTimes className="text-rose-500 text-sm" />,
                cls: "hover:bg-rose-500/25",
            });
        }
        if (currentStatus !== "cancelled") {
            buttons.push({
                label: "ابطال",
                status: "cancelled",
                icon: <FaBan className="text-slate-500 text-sm" />,
                cls: "hover:bg-slate-500/20",
            });
        }
        if (currentStatus !== "pending") {
            buttons.push({
                label: "بازگشت به در انتظار",
                status: "pending",
                icon: <FaUndo className="text-amber-500 text-sm" />,
                cls: "hover:bg-amber-500/25",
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

    if (buttons.length === 0 && !error) return null;

    return (
        <div className="flex flex-col items-stretch gap-2">
            {buttons.map((b) => (
                <button
                    key={b.status}
                    type="button"
                    disabled={pending}
                    onClick={() => run(b.status)}
                    className={`inline-flex w-full items-center justify-start gap-1.5 rounded-sm px-3 py-2 text-xs transition-all disabled:cursor-not-allowed disabled:opacity-50 ${b.cls}`}
                >
                    {b.icon}
                    {b.label}
                </button>
            ))}
            {error && (
                <p className="text-center text-[11px] text-rose-600 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
