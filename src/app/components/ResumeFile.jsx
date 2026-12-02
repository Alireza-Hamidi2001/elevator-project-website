// app/components/ResumeFile.jsx
"use client";

import { useState } from "react";
import { FaDownload, FaCheck, FaSpinner } from "react-icons/fa";
import { toast } from "@/app/components/toast";

export default function ResumeFile() {
    const [status, setStatus] = useState("idle"); // idle | downloading | done

    async function handleDownload(e) {
        e.preventDefault();
        if (status === "downloading") return;

        setStatus("downloading");

        try {
            const response = await fetch("/resume-abadis.pdf");
            if (!response.ok) throw new Error("خطا در دانلود فایل");

            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "resume-abadis.pdf";
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

            setStatus("done");
            toast.success("رزومه با موفقیت دانلود شد.");

            setTimeout(() => setStatus("idle"), 2500);
        } catch (err) {
            console.error(err);
            setStatus("idle");
            toast.error("خطا در دانلود رزومه. لطفاً دوباره تلاش کنید.");
        }
    }

    const isDownloading = status === "downloading";
    const isDone = status === "done";

    return (
        <p
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 bg-transparent text-white"
        >
            {isDownloading ? (
                <FaSpinner className="h-4 w-4 animate-spin" />
            ) : isDone ? (
                <FaCheck className="h-4 w-4 text-emerald-300" />
            ) : (
                <FaDownload className="h-4 w-4" />
            )}

            {isDownloading
                ? "در حال دانلود..."
                : isDone
                ? "دانلود شد!"
                : "دانلود رزومه"}
        </p>
    );
}
