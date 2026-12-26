"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import PersianNumber from "./PersianNumber";

const activeClass =
    "border-r-4 border-gray-400 dark:border-amber-300 dark:text-cream-50 text-night-700 dark:bg-night-700 bg-amber-800/10";
const idleClass =
    "text-night-700/70 dark:text-cream-50/50 hover:text-night-700 dark:hover:text-cream-50 hover:bg-night-700/5 dark:hover:bg-cream-50/5";

// لیست منو؛ دسکتاپ و موبایل هر دو از همین استفاده می‌کنند
function NavList({ links, badges = {}, onNavigate }) {
    const pathName = usePathname();
    const [openMenus, setOpenMenus] = useState({});

    const toggleMenu = (name) =>
        setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));

    const isActive = (item) =>
        item.href &&
        (item.exact
            ? pathName === item.href
            : pathName === item.href || pathName.startsWith(item.href + "/"));

    // زیرمنوها فقط با تطابق دقیق فعال می‌شوند
    const isChildActive = (child) => pathName === child.href;

    return (
        <ul className="flex flex-col gap-1 text-[1rem] flex-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
            {links.map((item) => {
                if (item.children) {
                    const isOpen = openMenus[item.name] || false;
                    const hasActiveChild = item.children.some(isChildActive);
                    const Icon = item.icon;

                    return (
                        <li key={item.name}>
                            <button
                                type="button"
                                onClick={() => toggleMenu(item.name)}
                                aria-expanded={isOpen}
                                className={`w-full px-4 py-2 rounded-sm transition-colors flex items-center gap-2 ${
                                    hasActiveChild
                                        ? "text-night-700 dark:text-cream-50 bg-night-700/5 dark:bg-cream-50/5"
                                        : idleClass
                                }`}
                            >
                                <Icon className="h-5 w-5 text-primary-600" />
                                <span>{item.name}</span>
                                <FaChevronDown
                                    className={`mr-auto h-3 w-3 transition-transform duration-300 ${
                                        isOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            <div
                                className={`grid transition-all duration-300 ease-out ${
                                    isOpen
                                        ? "grid-rows-[1fr] opacity-100 visible"
                                        : "grid-rows-[0fr] opacity-0 invisible"
                                }`}
                            >
                                <div className="overflow-hidden">
                                    <ul className="pr-3 mt-1">
                                        {item.children.map((child) => {
                                            const active = isChildActive(child);
                                            const ChildIcon = active
                                                ? child.iconActive || child.icon
                                                : child.icon;

                                            return (
                                                <li key={child.href}>
                                                    <Link
                                                        href={child.href}
                                                        onClick={onNavigate}
                                                        className={`px-4 py-2 rounded-sm transition-colors flex items-center gap-2 text-sm ${
                                                            active
                                                                ? activeClass
                                                                : idleClass
                                                        }`}
                                                    >
                                                        <ChildIcon className="h-4 w-4 text-primary-600" />
                                                        <span>
                                                            {child.name}
                                                        </span>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </div>
                        </li>
                    );
                }

                const active = isActive(item);
                const Icon = active ? item.iconActive || item.icon : item.icon;
                const count = item.badgeKey ? badges[item.badgeKey] ?? 0 : 0;

                return (
                    <li key={item.href}>
                        <Link
                            href={item.href}
                            onClick={onNavigate}
                            className={`px-4 py-2 rounded-sm transition-colors flex items-center gap-2 ${
                                active
                                    ? `${activeClass} hover:bg-amber-400/20 dark:hover:bg-night-600`
                                    : idleClass
                            }`}
                        >
                            <Icon
                                className={`h-5 w-5 ${
                                    active ? "text-current" : "text-primary-600"
                                }`}
                            />
                            <span className="text-sm">{item.name}</span>
                            {count > 0 && (
                                <span className="mr-auto min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                    <PersianNumber
                                        value={count > 99 ? "99+" : count}
                                    />
                                </span>
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

export default NavList;
