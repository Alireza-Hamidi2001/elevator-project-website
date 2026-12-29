// app/components/ExportExcelButton.jsx
"use client";

import { FaFileExcel } from "react-icons/fa";
import { MdDownload } from "react-icons/md";

export default function ExportExcelButton({ href, params = {} }) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
        if (v !== null && v !== undefined && v !== "" && v !== "all") {
            qs.set(k, String(v));
        }
    }
    const url = qs.toString() ? `${href}?${qs.toString()}` : href;

    return (
        <a
            href={url}
            download
            className="inline-flex mx-auto sm:mx-0 items-center gap-1 sm:gap-1.5 rounded-sm border border-emerald-600/30 bg-emerald-500/10 px-3 py-1.5 text-xs sm:font-medium text-emerald-700 transition-all hover:bg-emerald-500/20 dark:text-emerald-300"
        >
            <MdDownload className="h-3.5 w-3.5" />
            خروجی اکسل
        </a>
    );
}
