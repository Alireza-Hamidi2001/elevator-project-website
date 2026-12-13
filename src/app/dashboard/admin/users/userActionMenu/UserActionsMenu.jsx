// app/dashboard/admin/users/UserActionsMenu.jsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
    FaEllipsisV,
    FaRegEye,
    FaUserSlash,
    FaUserCheck,
    FaTrashAlt,
    FaFileInvoice,
    FaListAlt,
    FaMoneyBillWave,
} from "react-icons/fa";
import UserDetailsModal from "../UserDetailsModal/UserDetailsModal";
import InvoiceModal from "../invoices/InvoiceModal";
import UserFinancialModal from "../UserFinancialModal/UserFinancialModal";
import DeleteUserModal from "./DeleteUserModal";
import UserMenuItem from "./UserMenuItem";
import { MENU_WIDTH, CLOSE_DELAY, computePosition } from "./menuPosition";
import { estedad } from "@/app/_fonts/fonts";
import { toggleUserStatusAction, deleteUserAction } from "../actions";
import UserInvoicesModalClient from "../invoices/UserInvoicesModalClient";

export default function UserActionsMenu({ user, isCurrentUser }) {
    const router = useRouter();
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const closeTimer = useRef(null);

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [style, setStyle] = useState({});
    const [pending, setPending] = useState(null);
    const [error, setError] = useState(null);

    // وضعیت مدال‌ها
    const [modalOpen, setModalOpen] = useState(false);
    const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
    const [invoicesListOpen, setInvoicesListOpen] = useState(false);
    const [financialModalOpen, setFinancialModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const canDelete = user.role !== "admin" && !isCurrentUser;
    const canToggle = !isCurrentUser;
    const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();
    const isUserActive = user.is_active === true;

    const openMenu = useCallback(() => {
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
        closeTimer.current = setTimeout(() => {
            setMounted(false);
            setError(null);
        }, CLOSE_DELAY);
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

    const closeModal = useCallback(() => setModalOpen(false), []);
    const closeInvoiceModal = useCallback(() => setInvoiceModalOpen(false), []);
    const closeInvoicesList = useCallback(() => setInvoicesListOpen(false), []);
    const closeFinancialModal = useCallback(
        () => setFinancialModalOpen(false),
        [],
    );
    const closeDeleteModal = useCallback(() => {
        setDeleteOpen(false);
        setDeleteError(null);
    }, []);

    function handleView() {
        closeMenu();
        setModalOpen(true);
    }

    function handleNewInvoice() {
        if (!isUserActive) return;
        closeMenu();
        setInvoiceModalOpen(true);
    }

    function handleViewInvoices() {
        closeMenu();
        setInvoicesListOpen(true);
    }

    function handleViewFinancial() {
        closeMenu();
        setFinancialModalOpen(true);
    }

    function handleOpenDelete() {
        closeMenu();
        setDeleteError(null);
        setDeleteOpen(true);
    }

    async function handleToggle() {
        setError(null);
        setPending("toggle");
        try {
            const res = await toggleUserStatusAction(user.id, user.is_active);
            if (res?.error) {
                setError(res.error);
                return;
            }
            router.refresh();
            closeMenu();
        } catch {
            setError("خطایی رخ داد. دوباره تلاش کن.");
        } finally {
            setPending(null);
        }
    }

    async function handleDelete() {
        setDeleteError(null);
        setPending("delete");
        try {
            const res = await deleteUserAction(user.id);
            if (res?.error) {
                setDeleteError(res.error);
                return;
            }
            router.refresh();
            setDeleteOpen(false);
        } catch {
            setDeleteError("خطایی رخ داد. دوباره تلاش کن.");
        } finally {
            setPending(null);
        }
    }

    let order = 0;

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={mounted && visible ? closeMenu : openMenu}
                aria-haspopup="menu"
                aria-expanded={mounted && visible}
                aria-label={`عملیات ${fullName}`}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-night-700/60 transition-colors hover:bg-night-700/5 hover:text-night-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50 ${
                    mounted && visible
                        ? "bg-night-700/5 text-night-900 dark:bg-cream-50/10 dark:text-cream-50"
                        : ""
                }`}
            >
                <FaEllipsisV className="h-4 w-4" />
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
                        } z-[110] rounded-xl border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-800 p-1.5 shadow-2xl shadow-night-950/20 backdrop-blur-xl transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-90 opacity-0"
                        }`}
                    >
                        <UserMenuItem
                            icon={FaRegEye}
                            onClick={handleView}
                            visible={visible}
                            index={order++}
                        >
                            مشاهده جزئیات
                        </UserMenuItem>

                        <UserMenuItem
                            icon={FaFileInvoice}
                            onClick={handleNewInvoice}
                            disabled={!isUserActive}
                            visible={visible}
                            index={order++}
                        >
                            صدور فاکتور
                        </UserMenuItem>

                        <UserMenuItem
                            icon={FaListAlt}
                            onClick={handleViewInvoices}
                            visible={visible}
                            index={order++}
                        >
                            تمام فاکتورها
                        </UserMenuItem>

                        <UserMenuItem
                            icon={FaMoneyBillWave}
                            onClick={handleViewFinancial}
                            visible={visible}
                            index={order++}
                        >
                            کارنامه مالی
                        </UserMenuItem>

                        {canToggle && (
                            <UserMenuItem
                                icon={
                                    user.is_active ? FaUserSlash : FaUserCheck
                                }
                                onClick={handleToggle}
                                loading={pending === "toggle"}
                                disabled={pending !== null}
                                visible={visible}
                                index={order++}
                            >
                                {user.is_active
                                    ? "غیرفعال کردن کاربر"
                                    : "فعال کردن کاربر"}
                            </UserMenuItem>
                        )}

                        {canDelete && (
                            <>
                                <div className="mx-2 my-1.5 h-px bg-night-700/10 dark:bg-cream-50/10" />
                                <UserMenuItem
                                    icon={FaTrashAlt}
                                    danger
                                    onClick={handleOpenDelete}
                                    visible={visible}
                                    index={order++}
                                >
                                    حذف کاربر
                                </UserMenuItem>
                            </>
                        )}

                        {error && (
                            <p className="px-3 pb-2 pt-1 text-xs text-red-500">
                                {error}
                            </p>
                        )}
                    </div>,
                    document.body,
                )}

            {/* 👈 DeleteUserModal فقط یک بار، بیرون از createPortal */}
            <UserDetailsModal
                userId={user.id}
                open={modalOpen}
                onClose={closeModal}
            />

            <InvoiceModal
                user={user}
                open={invoiceModalOpen}
                onClose={closeInvoiceModal}
            />

            <UserInvoicesModalClient
                user={user}
                open={invoicesListOpen}
                onClose={closeInvoicesList}
            />

            <UserFinancialModal
                user={user}
                open={financialModalOpen}
                onClose={closeFinancialModal}
            />

            {canDelete && (
                <DeleteUserModal
                    open={deleteOpen}
                    onClose={closeDeleteModal}
                    user={user}
                    pending={pending === "delete"}
                    onDelete={handleDelete}
                    error={deleteError}
                />
            )}
        </>
    );
}
