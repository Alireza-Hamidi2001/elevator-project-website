// app/components/ContractMenu.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaEllipsisV, FaPrint, FaTrashAlt } from "react-icons/fa";
import { printContract } from "@/_lib/printContract";
import { estedad } from "@/app/_fonts/fonts";
import DeleteContractModal from "@/app/components/DeleteContractModal";
import ContractActions from "@/app/dashboard/contracts/ContractActions";

const MENU_WIDTH = 220;
const CLOSE_DELAY = 120;

export default function ContractMenu({
    contract,
    customer,
    equipment,
    canDelete,
    viewerRole,
}) {
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const closeTimer = useRef(null);

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState({});
    const [deleteOpen, setDeleteOpen] = useState(false);

    const isActive = contract.status === "active";
    const canPrint = isActive;
    const canActions =
        viewerRole === "admin" ||
        viewerRole === "CommercialSpecialist" ||
        viewerRole === "user";

    function openMenu() {
        
        clearTimeout(closeTimer.current);
        const rect = triggerRef.current.getBoundingClientRect();

        // ارتفاع تقریبی popover (با احتساب دکمه‌های عملیاتی)
        const estimatedHeight = 280;
        const top =
            rect.bottom + 8 + estimatedHeight > window.innerHeight
                ? rect.top - 8 - estimatedHeight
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
            <button
                ref={triggerRef}
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    mounted && visible ? closeMenu() : openMenu();
                }}
                aria-label="گزینه‌های بیشتر"
                aria-haspopup="menu"
                aria-expanded={mounted && visible}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-night-700/60 transition-colors hover:bg-night-700/10 hover:text-night-900 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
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
                        } z-[110] rounded-xl border border-amber-800/30 dark:border-night-700 bg-white dark:bg-night-800 p-2 shadow-2xl transition duration-200 ease-out ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-95 opacity-0"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex flex-col gap-1.5">
                            {/* دکمه‌های عملیاتی (تایید/رد/ابطال/بازگشت) */}
                            {canActions && (
                                <ContractActions
                                    contractId={contract.id}
                                    currentStatus={contract.status}
                                    viewerRole={viewerRole}
                                />
                            )}

                            {/* پرینت */}
                            {canPrint && (
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handlePrint}
                                    className="inline-flex w-full items-center justify-start gap-1.5 rounded-sm  px-1 sm:px py-2 text-xs transition-all hover:bg-blue-500/20"
                                >
                                    <FaPrint className="h-3 w-3 text-blue-500" />
                                    پرینت قرارداد
                                </button>
                            )}
                            <hr className="text-black/20 dark:text-white/20" />
                            {/* حذف */}
                            {canDelete && (
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleDelete}
                                    className="inline-flex w-full items-center justify-start gap-1.5 rounded-sm px-3 py-2 text-xs text-rose-600 transition-all hover:bg-rose-500/15 dark:text-rose-400"
                                >
                                    <FaTrashAlt className="h-3 w-3" />
                                    حذف قرارداد
                                </button>
                            )}

                            {!canActions && !canPrint && !canDelete && (
                                <p className="px-3 py-2 text-xs text-night-700/60 dark:text-cream-50/60">
                                    گزینه‌ای موجود نیست.
                                </p>
                            )}
                        </div>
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
