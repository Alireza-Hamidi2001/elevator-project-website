// components/SideNavigation.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-config";
import Logo from "./Logo";
import Theme from "./Theme";
import PersianNumber from "./PersianNumber";
import { useEffect, useRef, useState } from "react";
import LogoutButton from "./LogoutButton";

function SideNavigation({ role, badges = {} }) {
    const pathName = usePathname();
    const links = navItems.filter((item) => item.roles.includes(role));

    const isActive = (item) =>
        item.exact
            ? pathName === item.href
            : pathName === item.href || pathName.startsWith(item.href + "/");

    const activeIndex = links.findIndex((item) => isActive(item));

    // برای انیمیشن حباب (Bubble) در موبایل
    const navContainerRef = useRef(null);
    const itemRefs = useRef([]);
    const [bubbleStyle, setBubbleStyle] = useState({ left: 0, opacity: 0 });

    useEffect(() => {
        if (
            activeIndex !== -1 &&
            itemRefs.current[activeIndex] &&
            navContainerRef.current
        ) {
            const activeEl = itemRefs.current[activeIndex];
            const container = navContainerRef.current;

            const activeCenter = activeEl.offsetLeft + activeEl.offsetWidth / 2;
            const containerCenter = container.offsetWidth / 2;

            setBubbleStyle({
                left: activeCenter - containerCenter,
                opacity: 1,
            });
        }
    }, [activeIndex]);

    return (
        <>
            {/* ── سایدبار دسکتاپ ───────────────────────── */}
            <nav className="hidden md:flex flex-col py-4 px-6 sticky top-0 h-screen bg-cream-50 dark:bg-night-800 shadow-sm border-l border-cream-200 dark:border-night-700">
                <div className="flex items-center gap-2 mb-6">
                    <Logo />
                    <Link
                        prefetch={false}
                        href="/"
                    >
                        <p>صفحه اصلی</p>
                    </Link>
                    <Theme />
                </div>

                {/* لیست آیتم‌ها */}
                <ul className="flex flex-col gap-1 text-[1rem] flex-1">
                    {links.map((item) => {
                        const active = isActive(item);
                        const Icon = active
                            ? item.iconActive || item.icon
                            : item.icon;
                        const count = item.badgeKey
                            ? badges[item.badgeKey] ?? 0
                            : 0;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    prefetch={false}
                                    className={`px-4 py-2 rounded-sm transition-colors flex items-center gap-2 ${
                                        active
                                            ? "border-r-4 border-gray-400 dark:border-amber-300 dark:text-cream-50 text-night-700 dark:bg-night-700 bg-amber-800/10 hover:bg-amber-400/20 dark:hover:bg-night-600"
                                            : "text-night-700/70 dark:text-cream-50/50 hover:text-night-700 dark:hover:text-cream-50 hover:bg-night-700/5 dark:hover:bg-cream-50/5"
                                    }`}
                                >
                                    <Icon
                                        className={`h-5 w-5 ${
                                            active
                                                ? "text-current"
                                                : "text-primary-600"
                                        }`}
                                    />
                                    <span>{item.name}</span>
                                    {count > 0 && (
                                        <span className="mr-auto min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                            <PersianNumber
                                                value={
                                                    count > 99 ? "99+" : count
                                                }
                                            />
                                        </span>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
                <div className="mt-auto pt-4 border-t border-night-700/20 dark:border-cream-50/20">
                    <LogoutButton />
                </div>
            </nav>

            {/* ── نوار پایین موبایل/تبلت ───────────────── */}
            <nav className="backdrop-blur-lg md:hidden fixed bottom-0 left-0 right-0 z-30 px-3 pb-3 pt-0 pointer-events-none">
                <div className="relative rounded-sm pointer-events-auto">
                    <div
                        ref={navContainerRef}
                        className="relative flex items-center justify-around px-2 h-16"
                    >
                        {/* حباب متحرک */}
                        <div
                            className="absolute -top-6 w-15 h-15 bg-cream-50 dark:bg-night-950 rounded-full flex items-center justify-center shadow-lg transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] pointer-events-none"
                            style={{
                                left: "50%",
                                transform: `translateX(calc(-50% + ${bubbleStyle.left}px))`,
                                opacity: bubbleStyle.opacity,
                            }}
                        >
                            <div className="w-14 h-14 bg-amber-400 dark:bg-amber-600/50 shadow-lg rounded-full flex items-center justify-center">
                                {activeIndex !== -1 &&
                                    (() => {
                                        const ActiveIcon =
                                            links[activeIndex].iconActive ||
                                            links[activeIndex].icon;
                                        return (
                                            <ActiveIcon className="w-7 h-7 text-white" />
                                        );
                                    })()}
                            </div>
                        </div>

                        {/* آیتم‌های منو */}
                        {links.map((item, index) => {
                            const active = isActive(item);
                            const Icon = item.icon;
                            const count = item.badgeKey
                                ? badges[item.badgeKey] ?? 0
                                : 0;

                            return (
                                <div
                                    key={item.href}
                                    ref={(el) => (itemRefs.current[index] = el)}
                                    className="relative flex-1 flex justify-center h-full"
                                >
                                    <Link
                                        href={item.href}
                                        prefetch={false}
                                        className="relative z-10 w-full h-full flex items-center justify-center text-white hover:text-white transition-colors duration-300"
                                        aria-label={item.name}
                                    >
                                        {!active && (
                                            <div className="relative">
                                                <Icon className="w-7 h-7 transition-transform duration-300 hover:scale-110 text-black dark:text-white" />
                                                {count > 0 && (
                                                    <span className="absolute -top-1.5 -right-2 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold border border-red-700">
                                                        <PersianNumber
                                                            value={
                                                                count > 99
                                                                    ? "99+"
                                                                    : count
                                                            }
                                                        />
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <span
                                            className={`absolute bottom-1.5 w-2 h-2 rounded-full bg-amber-500 transition-all duration-300 ${
                                                active
                                                    ? "opacity-100 scale-100"
                                                    : "opacity-0 scale-0"
                                            }`}
                                        />
                                    </Link>
                                </div>
                            );
                        })}

                        {/* دکمه خروج در موبایل */}
                        <div className="relative flex-1 flex justify-center h-full">
                            <LogoutButton onMenuClose={() => {}} />
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}

export default SideNavigation;
