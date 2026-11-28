// app/dashboard/admin/users/InvoiceRowActionsMenu.jsx
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { FaPrint, FaTrashAlt, FaEllipsisV } from "react-icons/fa";
import { estedad } from "@/app/_fonts/fonts";

const MENU_WIDTH = 176;
const MENU_HEIGHT_ESTIMATE = 120;
const GAP = 8;
const EDGE = 12;
const CLOSE_DELAY = 160;

function computePosition(rect) {
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp =
        spaceBelow < MENU_HEIGHT_ESTIMATE + GAP + EDGE &&
        rect.top > MENU_HEIGHT_ESTIMATE;

    const left = Math.min(
        Math.max(EDGE, rect.left),
        window.innerWidth - MENU_WIDTH - EDGE,
    );
    const originX = rect.left + rect.width / 2 - left;

    return {
        left,
        ...(openUp
            ? { bottom: window.innerHeight - rect.top + GAP }
            : { top: rect.bottom + GAP }),
        transformOrigin: `${originX}px ${openUp ? "bottom" : "top"}`,
    };
}

export default function InvoiceRowActionsMenu({ onPrint, onDelete }) {
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const closeTimer = useRef(null);

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState({});

    const openMenu = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();

        clearTimeout(closeTimer.current);
        const rect = triggerRef.current.getBoundingClientRect();
        setStyle(computePosition(rect));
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

        const onPointerDown = (e) => {
            if (
                menuRef.current?.contains(e.target) ||
                triggerRef.current?.contains(e.target)
            )
                return;
            closeMenu();
        };
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                closeMenu();
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        window.addEventListener("scroll", closeMenu, true);
        window.addEventListener("resize", closeMenu);

        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("scroll", closeMenu, true);
            window.removeEventListener("resize", closeMenu);
        };
    }, [mounted, closeMenu]);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={mounted && visible ? closeMenu : openMenu}
                aria-haspopup="menu"
                aria-expanded={mounted && visible}
                aria-label="عملیات فاکتور"
                className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-night-700/60 transition-colors hover:bg-night-700/10 hover:text-night-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50 ${
                    mounted && visible
                        ? "bg-night-700/10 text-night-900 dark:bg-cream-50/10 dark:text-cream-50"
                        : ""
                }`}
            >
                <FaEllipsisV className="h-3.5 w-3.5" />
            </button>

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
                        } z-[120] rounded-xl border border-night-700/10 bg-white/95 p-1.5 shadow-2xl shadow-night-950/20 backdrop-blur-xl transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none dark:border-cream-50/10 dark:bg-night-800/95 ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-90 opacity-0"
                        }`}
                    >
                        <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                closeMenu();
                                onPrint();
                            }}
                            style={{
                                transitionDelay: visible ? "60ms" : "0ms",
                            }}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-xs text-night-800 transition-[opacity,transform,background-color] duration-200 motion-reduce:transition-none hover:bg-night-700/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-cream-50 dark:hover:bg-cream-50/10 ${
                                visible
                                    ? "translate-x-0 opacity-100"
                                    : "translate-x-2 opacity-0"
                            }`}
                        >
                            <FaPrint className="h-3.5 w-3.5 opacity-80 text-blue-600 dark:text-blue-400" />
                            پرینت فاکتور
                        </button>

                        <div className="mx-2 my-1 h-px bg-night-700/10 dark:bg-cream-50/10" />

                        <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                closeMenu();
                                onDelete();
                            }}
                            style={{
                                transitionDelay: visible ? "105ms" : "0ms",
                            }}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-xs text-red-600 transition-[opacity,transform,background-color] duration-200 motion-reduce:transition-none hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400 dark:hover:bg-red-500/10 ${
                                visible
                                    ? "translate-x-0 opacity-100"
                                    : "translate-x-2 opacity-0"
                            }`}
                        >
                            <FaTrashAlt className="h-3.5 w-3.5 opacity-80" />
                            حذف فاکتور
                        </button>
                    </div>,
                    document.body,
                )}
        </>
    );
}
