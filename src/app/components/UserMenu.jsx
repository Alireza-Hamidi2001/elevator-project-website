// app/components/UserMenu.jsx
"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { estedad } from "../_fonts/fonts";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardHome } from "@/_lib/routes";
import { FaUser } from "react-icons/fa";
import { RiDashboardFill } from "react-icons/ri";
import LogoutButton from "./LogoutButton";
import { navItems } from "./nav-config";

export default function UserMenu({ profile }) {
    const [open, setOpen] = useState(false);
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

    // فقط منوهای مجاز برای نقش کاربر
    const quickLinks = useMemo(
        () =>
            navItems.filter((item) =>
                item.roles.includes(profile?.role ?? "user"),
            ),
        [profile?.role],
    );

    const isActive = (item) =>
        item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");

    return (
        <div
            ref={ref}
            className="relative"
        >
            <button
                onClick={() => setOpen((o) => !o)}
                className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold cursor-pointer hover:ring-2 hover:ring-blue-400 transition overflow-hidden"
                aria-label="منوی کاربر"
            >
                {profile?.avatar_url ? (
                    <img
                        src={profile.avatar_url}
                        alt={fullName || "کاربر"}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    initial
                )}
            </button>

            {/* منو */}
            <div
                className={`${
                    estedad.className
                } absolute right-0 mt-2 w-62  bg-white dark:bg-night-800 rounded-lg shadow-lg border border-night-700/10 dark:border-cream-50/10 overflow-hidden transition-all duration-200 origin-top ${
                    open
                        ? "opacity-100 visible scale-y-100"
                        : "opacity-0 invisible scale-y-95 pointer-events-none"
                }`}
            >
                <div className="px-4 py-3">
                    <p className="flex items-center justify-center py-2 gap-2 text-sm font-medium text-night-900/75 dark:text-cream-50/75">
                        <FaUser />
                        {fullName || "کاربر"}
                        <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                            ( {profile?.role === "admin" ? "مدیر" : "کاربر"} )
                        </span>
                    </p>
                </div>

                {quickLinks.length > 0 && (
                    <div className="border-t border-amber-800/20 dark:border-night-700 mt-1 pt-2">
                        <nav className="min-h-64 overflow-y-auto pb-1">
                            {quickLinks.map((item) => {
                                const active = isActive(item);
                                const Icon = active
                                    ? item.iconActive
                                    : item.icon;
                                return (
                                    <Link
                                        key={item.href}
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
