// app/components/UserMenu.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaUser, FaChevronDown } from "react-icons/fa";
import { estedad } from "../_fonts/fonts";
import LogoutButton from "./LogoutButton";
import { navItems } from "./nav-config";
import Image from "next/image";

// 👈 برچسب نقش‌ها
const ROLE_LABELS = {
    admin: "مدیر",
    user: "کاربر عادی",
    CommercialSpecialist: "کارشناس امور مالی و قراردادها",
    MaintenanceSpecialist: "کارشناس تعمیرات و تکنسین",
};

export default function UserMenu({ profile }) {
    const [open, setOpen] = useState(false);
    // 👈 state برای باز/بسته شدن منوهای آکاردئونی (با کلید = item.name)
    const [openMenus, setOpenMenus] = useState({});
    const ref = useRef(null);
    const pathname = usePathname();

    useEffect(() => {
        function onClickOutside(e) {
            if (e.target.closest("[data-logout-modal]")) return;
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const initial = profile?.first_name?.[0] ?? "؟";
    const fullName = `${profile?.first_name ?? ""} ${
        profile?.last_name ?? ""
    }`.trim();

    const role = profile?.role ?? "user";
    const roleLabel = ROLE_LABELS[role] || "کاربر";

    // فقط منوهای مجاز برای نقش کاربر
    const quickLinks = useMemo(
        () => navItems.filter((item) => item.roles.includes(role)),
        [role],
    );

    const isActive = (item) =>
        item.href &&
        (item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/"));

    const toggleSubMenu = (name) => {
        setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));
    };

    return (
        <div
            ref={ref}
            className="relative"
        >
            <button
                onClick={() => setOpen((o) => !o)}
                className="relative w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold cursor-pointer hover:ring-2 hover:ring-blue-400 transition overflow-hidden"
                aria-label="منوی کاربر"
            >
                {profile?.avatar_url ? (
                    <Image
                        src={profile.avatar_url}
                        alt={fullName || "کاربر"}
                        className="w-full h-full object-cover"
                        fill
                    />
                ) : (
                    initial
                )}
            </button>

            {/* منو */}
            <div
                className={`${
                    estedad.className
                } absolute right-0 mt-2 w-62 bg-white dark:bg-night-800 rounded-lg shadow-lg border border-night-700/10 dark:border-cream-50/10 overflow-hidden transition-all duration-200 origin-top ${
                    open
                        ? "opacity-100 visible scale-y-100"
                        : "opacity-0 invisible scale-y-95 pointer-events-none"
                }`}
            >
                <div className="px-4 py-3">
                    <div className="flex flex-col items-center justify-center py-2 gap-2 text-sm font-medium text-night-900/75 dark:text-cream-50/75">
                        <p className="flex items-center gap-1">
                            <FaUser />
                            {fullName || "کاربر"}
                        </p>
                        <p>( {roleLabel} )</p>
                    </div>
                </div>

                {quickLinks.length > 0 && (
                    <div className="border-t border-amber-800/20 dark:border-night-700 mt-1 pt-2">
                        <nav className="min-h-64 overflow-y-auto pb-1">
                            {quickLinks.map((item) => {
                                // 👈 منوی آکاردئونی
                                if (item.children) {
                                    const isOpen =
                                        openMenus[item.name] || false;
                                    const hasActiveChild = item.children.some(
                                        (child) => isActive(child),
                                    );
                                    const Icon = hasActiveChild
                                        ? item.iconActive || item.icon
                                        : item.icon;

                                    return (
                                        <div key={`menu-${item.name}`}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleSubMenu(item.name)
                                                }
                                                className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition ${
                                                    hasActiveChild
                                                        ? "text-night-900 dark:text-cream-50 bg-night-700/10 dark:bg-cream-50/10"
                                                        : "text-night-900/75 hover:text-night-900 hover:bg-night-700/5 dark:text-cream-50/75 dark:hover:text-cream-50 dark:hover:bg-cream-50/5"
                                                }`}
                                            >
                                                <Icon />
                                                <span className="flex-1 text-right">
                                                    {item.name}
                                                </span>
                                                <FaChevronDown
                                                    className={`h-3 w-3 transition-transform duration-300 ${
                                                        isOpen
                                                            ? "rotate-180"
                                                            : ""
                                                    }`}
                                                />
                                            </button>

                                            {/* زیرمنوها با انیمیشن نرم */}
                                            <div
                                                className={`grid transition-all duration-300 ease-out ${
                                                    isOpen
                                                        ? "grid-rows-[1fr] opacity-100"
                                                        : "grid-rows-[0fr] opacity-0"
                                                }`}
                                            >
                                                <div className="overflow-hidden">
                                                    <ul className="pr-6 pb-1">
                                                        {item.children.map(
                                                            (child) => {
                                                                const childActive =
                                                                    isActive(
                                                                        child,
                                                                    );
                                                                const ChildIcon =
                                                                    childActive
                                                                        ? child.iconActive ||
                                                                          child.icon
                                                                        : child.icon;
                                                                return (
                                                                    <li
                                                                        key={
                                                                            child.href
                                                                        }
                                                                    >
                                                                        <Link
                                                                            href={
                                                                                child.href
                                                                            }
                                                                            onClick={() =>
                                                                                setOpen(
                                                                                    false,
                                                                                )
                                                                            }
                                                                            className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition ${
                                                                                childActive
                                                                                    ? "text-night-900 dark:text-cream-50 bg-night-700/10 dark:bg-cream-50/10"
                                                                                    : "text-night-900/75 hover:text-night-900 hover:bg-night-700/5 dark:text-cream-50/75 dark:hover:text-cream-50 dark:hover:bg-cream-50/5"
                                                                            }`}
                                                                        >
                                                                            <ChildIcon />
                                                                            {
                                                                                child.name
                                                                            }
                                                                        </Link>
                                                                    </li>
                                                                );
                                                            },
                                                        )}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                }

                                // 👈 منوی معمولی
                                const active = isActive(item);
                                const Icon = active
                                    ? item.iconActive || item.icon
                                    : item.icon;

                                return (
                                    <Link
                                        key={`link-${item.name}`}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition ${
                                            active
                                                ? "text-night-900 dark:text-cream-50 bg-night-700/10 dark:bg-cream-50/10"
                                                : "text-night-900/75 hover:text-night-900 hover:bg-night-700/5 dark:text-cream-50/75 dark:hover:text-cream-50 dark:hover:bg-cream-50/5"
                                        }`}
                                    >
                                        <Icon />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                )}

                <div className="border-t border-amber-800/20 dark:border-night-700 mt-1 pt-2">
                    <LogoutButton onMenuClose={() => setOpen(false)} />
                </div>
            </div>
        </div>
    );
}
