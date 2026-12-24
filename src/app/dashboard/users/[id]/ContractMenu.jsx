// app/dashboard/contracts/ContractMenu.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaEllipsisV, FaPrint, FaTrashAlt } from "react-icons/fa";
import { printContract } from "@/_lib/printContract";
import { estedad } from "@/app/_fonts/fonts";
import DeleteContractModal from "@/app/components/DeleteContractModal";

const MENU_WIDTH = 180;
const CLOSE_DELAY = 120;

export default function ContractMenu({
    contract,
    customer,
    equipment,
    canDelete,
}) {
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const closeTimer = useRef(null);

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState({});
    const [deleteOpen, setDeleteOpen] = useState(false);

    const isActive = contract.status === "active";

    function openMenu() {
        clearTimeout(closeTimer.current);
        const rect = triggerRef.current.getBoundingClientRect();
        const top =
            rect.bottom + 8 + 180 > window.innerHeight
                ? rect.top - 8 - 120
                : rect.bottom + 8;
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
    }

    function closeMenu() {
        setVisible(false);
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setMounted(false), CLOSE_DELAY);
    }

    function toggleMenu(e) {
        e.stopPropagation();
        mounted && visible ? closeMenu() : openMenu();
    }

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
    }, [mounted]);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    function handlePrint(e) {
        e.stopPropagation();
        closeMenu();
        printContract(contract, customer, equipment);
    }

    function handleDelete(e) {
        e.stopPropagation();
        closeMenu();
        setTimeout(() => setDeleteOpen(true), 100);
    }

    return (
        <>
            <div
                ref={triggerRef}
                role="button"
                tabIndex={0}
                onClick={toggleMenu}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleMenu(e);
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
                        } z-[110] rounded-xl border border-amber-800/30 dark:border-night-700 bg-white dark:bg-night-800 p-1.5 shadow-2xl transition duration-200 ease-out ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-95 opacity-0"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                    >
                        {isActive && (
                            <button
                                type="button"
                                role="menuitem"
                                onClick={handlePrint}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-sm text-night-700 transition-colors hover:bg-emerald-500/10 dark:text-cream-50/70"
                            >
                                <FaPrint className="h-3.5 w-3.5 text-emerald-600" />
                                پرینت قرارداد
                            </button>
                        )}

                        {canDelete && (
                            <button
                                type="button"
                                role="menuitem"
                                onClick={handleDelete}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-sm text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-300"
                            >
                                <FaTrashAlt className="h-3.5 w-3.5" />
                                حذف قرارداد
                            </button>
                        )}

                        {!isActive && !canDelete && (
                            <p className="px-3 py-2 text-xs text-night-700/60 dark:text-cream-50/60">
                                گزینه‌ای موجود نیست.
                            </p>
                        )}
                    </div>,
                    document.body,
                )}

            <DeleteContractModal
                contract={contract}
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
            />
        </>
    );
}
