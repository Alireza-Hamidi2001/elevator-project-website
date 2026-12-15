// app/dashboard/contracts/DeleteContractButton.jsx
"use client";

import DeleteContractModal from "@/app/components/DeleteContractModal";
import { useState } from "react";
import { FaTrashAlt } from "react-icons/fa";

export default function DeleteContractButton({ contract }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="حذف قرارداد"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rose-600/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-600 transition-all hover:bg-rose-500/20 dark:text-rose-300"
            >
                <FaTrashAlt className="h-3 w-3" />
                حذف
            </button>
            <DeleteContractModal
                contract={contract}
                open={open}
                onClose={() => setOpen(false)}
            />
        </>
    );
}
