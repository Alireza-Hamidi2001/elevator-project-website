"use client";

import Link from "next/link";
import { navItems } from "./nav-config";
import Logo from "./Logo";
import Theme from "./Theme";
import LogoutButton from "./LogoutButton";
import NavList from "./NavList";
import MobileMenu from "./DashboardMobileMenu";

function SideNavigation({ role, badges = {} }) {
    const links = navItems.filter((item) => item.roles.includes(role));

    return (
        <>
            {/* ── سایدبار دسکتاپ ───────────────────────── */}
            <nav className="hidden md:flex flex-col py-4 px-6 sticky top-0 h-dvh bg-cream-50 dark:bg-night-800 shadow-sm border-l border-cream-200 dark:border-night-700">
                <div className="flex items-center gap-2 mb-6">
                    <Logo />
                    <Link href="/">
                        <p>صفحه اصلی</p>
                    </Link>
                    <Theme />
                </div>

                <NavList
                    links={links}
                    badges={badges}
                />

                <div className="mt-auto pt-4 border-t border-night-700/20 dark:border-cream-50/20">
                    <LogoutButton />
                </div>
            </nav>

            {/* ── منوی موبایل/تبلت ───────────────── */}
            <MobileMenu
                links={links}
                badges={badges}
            />
        </>
    );
}

export default SideNavigation;
