// app/dashboard/admin/users/UserActionsMenu.jsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    FaEllipsisV,
    FaRegEye,
    FaUserSlash,
    FaUserCheck,
    FaTrashAlt,
} from "react-icons/fa";
import DeleteUserModal from "./DeleteUserModal";
import UserMenuItem from "./UserMenuItem";
import { MENU_WIDTH, CLOSE_DELAY, computePosition } from "./menuPosition";
import { estedad } from "@/app/_fonts/fonts";
import { toggleUserStatusAction } from "../actions";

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
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const canDelete = user.role !== "admin" && !isCurrentUser;
    const canToggle = !isCurrentUser;
    const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();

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
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-night-700/60 transition-colors hover:bg-night-700/5 hover:text-night-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-cream-50/60 dark:hover:bg-cream-50/10 dark:hover:text-cream-50`}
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
                        } z-[110] rounded-xl border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-800 p-1.5 shadow-2xl shadow-night-950/20 backdrop-blur-xl transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            visible
                                ? "scale-100 opacity-100"
                                : "scale-90 opacity-0"
                        }`}
                    >
                        {/* لینک به صفحه‌ی جزئیات */}
                        <Link
                            href={`/dashboard/users/${user.id}`}
                            onClick={closeMenu}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-sm text-night-700 transition-colors hover:bg-amber-800/10 dark:text-cream-50/70 dark:hover:bg-night-700"
                            style={{
                                transitionDelay: visible
                                    ? `${order * 40}ms`
                                    : "0ms",
                            }}
                        >
                            <FaRegEye className="h-4 w-4 text-primary-600" />
                            مشاهده جزئیات
                        </Link>
                        {(order++, null)}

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
                                    onClick={() => {
                                        closeMenu();
                                        setDeleteError(null);
                                        setDeleteOpen(true);
                                    }}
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

            {canDelete && (
                <DeleteUserModal
                    open={deleteOpen}
                    onClose={() => {
                        setDeleteOpen(false);
                        setDeleteError(null);
                    }}
                    user={user}
                    pending={pending === "delete"}
                    onDelete={async () => {
                        setDeleteError(null);
                        setPending("delete");
                        try {
                            const { deleteUserAction } = await import(
                                "../actions"
                            );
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
                    }}
                    error={deleteError}
                />
            )}
        </>
    );
}
