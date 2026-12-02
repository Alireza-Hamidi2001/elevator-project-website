// app/components/ResumeFile.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { FaDownload, FaCheck } from "react-icons/fa";
import { toast } from "@/app/components/toast";
import FloatingButton from "./FloatingButton";

const RESUME_URL = "/resume-abadis.pdf";

export default function ResumeFile() {
    const [started, setStarted] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    function handleClick() {
        setStarted(true);
        toast.success("دانلود رزومه شروع شد.");

        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setStarted(false), 2500);
    }

    return (
        <FloatingButton
            href={RESUME_URL}
            download="resume-abadis.pdf"
            onClick={handleClick}
            icon={started ? FaCheck : FaDownload}
            label={started ? "دانلود شروع شد" : "دانلود رزومه شرکت"}
            expanded={started}
            iconClassName={
                started
                    ? ""
                    : "transition-transform duration-300 group-hover:translate-y-0.5"
            }
        />
    );
}
