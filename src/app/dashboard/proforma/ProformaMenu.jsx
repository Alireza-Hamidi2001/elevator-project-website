// app/dashboard/proforma/ProformaMenu.jsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { FaEllipsisV, FaPrint } from "react-icons/fa";
import ProformaActions from "./ProformaActions";
import { printProforma } from "@/_lib/printProforma";
import { estedad } from "@/app/_fonts/fonts";

const MENU_WIDTH = 220;
const CLOSE_DELAY = 120;

export default function ProformaMenu({
    proforma,
    viewerRole,
    isOwner = false,
    items = [],
}) {
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const closeTimer = useRef(null);

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState({});

    const isApproved = proforma.status === "approved";

    const openMenu = useCallback(() => {
        clearTimeout(closeTimer.current);
        const rect = triggerRef.current.getBoundingClientRect();

        // موقعیت: زیر trigger، یا بالا اگه جا نبود
        const estimatedHeight = 220; // ارتفاع تقریبی popover
        const top =
            rect.bottom + 8 + estimatedHeight > window.innerHeight
                ? rect.top - 8 - estimatedHeight
                : rect.bottom + 8;

        // راست‌چین (RTL) — چسبیده به راست trigger
        const left = Math.max(
            8,
            Math.min(
                rect.right - MENU_WIDTH,
                window.innerWidth - MENU_WIDTH - 8,
            ),
        );

        setStyle({ top, left });
        setMounted(true);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => setVisible(true)),
        );
    }, []);

    const closeMenu = useCallback(() => {
        setVisible(false);
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setMounted(false), CLOSE_DELAY);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        const onDown = (e) => {
            if (
                menuRef.current?.contains(e.target) ||
                triggerRef.current?.contains(e.target)
            )
                return;
            closeMenu();
        };
        const onKey = (e) => {
            if (e.key === "Escape") closeMenu();
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        window.addEventListener("scroll", closeMenu, true);
        window.addEventListener("resize", closeMenu);

        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
            window.removeEventListener("scroll", closeMenu, true);
            window.removeEventListener("resize", closeMenu);
        };
    }, [mounted, closeMenu]);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    function handlePrint(e) {
        e.stopPropagation();
        closeMenu();
        printProforma(proforma, items);
    }

    return (
        <>
            <div
                ref={triggerRef}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                    e.stopPropagation();
                    mounted && visible ? closeMenu() : openMenu();
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        mounted && visible ? closeMenu() : openMenu();
                    }
                }}
                aria-label="گزینه‌های بیشتر"
                aria-haspopup="menu"
                aria-expanded={mounted && visible}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-night-700/60 transition-colors hover:bg-night-700/10 hover:text-night-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50 shrink-0"
            >
                <FaEllipsisV className="h-3.5 w-3.5" />
            </div>

            {mounted &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="menu"
                        dir="rtl"
                        style={{
                            position: "fixed",
                            width: MENU_WIDTH,
                            ...style,
                        }}
                        className={`${
                            estedad.className
                        } z-[110] rounded-xl max-w-fit border border-amber-800/30 dark:border-night-700 bg-white dark:bg-night-800 p-2 shadow-2xl shadow-night-950/20 transition duration-200 ease-out ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-95 opacity-0"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* دکمه‌ها — زیر هم */}
                        <div className="flex flex-col gap-1.5">
                            <ProformaActions
                                proformaId={proforma.id}
                                currentStatus={proforma.status}
                                viewerRole={viewerRole}
                                isOwner={isOwner}
                            />

                            <button
                                type="button"
                                role="menuitem"
                                onClick={handlePrint}
                                className="inline-flex border-t border-black/20 dark:border-white/20 w-full items-center justify-start gap-1.5 rounded-sm  px-3 py-2 text-xs transition-all hover:bg-blue-500/20"
                            >
                                <FaPrint className="h-3 w-3 text-blue-500" />
                                پرینت پیش‌فاکتور
                            </button>
                        </div>
                    </div>,
                    document.body,
                )}
        </>
    );
}
