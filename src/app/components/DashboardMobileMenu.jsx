"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import Theme from "./Theme";
import LogoutButton from "./LogoutButton";
import NavList from "./NavList";

// مرکز دایره دقیقاً روی مرکز دکمه است (۱rem فاصله + نصف دکمه ۳rem)
const ORIGIN =
    "calc(100% - 2.5rem) calc(2.5rem + env(safe-area-inset-top, 0px))";

function MobileMenu({ links, badges = {} }) {
    // const pathName = usePathname();
    // const [isOpen, setIsOpen] = useState(false);
    // const close = () => setIsOpen(false);

    // const hasBadge = links.some(
    //     (item) => item.badgeKey && (badges[item.badgeKey] ?? 0) > 0,
    // );

    // // با تغییر صفحه منو بسته شود
    // useEffect(() => {
    //     setIsOpen(false);
    // }, [pathName]);

    // // قفل اسکرول، بستن با Escape و هنگام رفتن به سایز دسکتاپ
    // useEffect(() => {
    //     if (!isOpen) return;

    //     const desktop = window.matchMedia("(min-width: 768px)");
    //     const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    //     const onResize = (e) => e.matches && setIsOpen(false);
    //     const previousOverflow = document.body.style.overflow;

    //     document.body.style.overflow = "hidden";
    //     window.addEventListener("keydown", onKey);
    //     desktop.addEventListener("change", onResize);

    //     return () => {
    //         document.body.style.overflow = previousOverflow;
    //         window.removeEventListener("keydown", onKey);
    //         desktop.removeEventListener("change", onResize);
    //     };
    // }, [isOpen]);

    // const line =
    //     "absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-300";

    // return (
    //     <div className="md:hidden">
    //         <button
    //             type="button"
    //             onClick={() => setIsOpen((v) => !v)}
    //             aria-expanded={isOpen}
    //             aria-controls="mobile-menu"
    //             aria-label={isOpen ? "بستن منو" : "باز کردن منو"}
    //             style={{ top: "calc(1rem + env(safe-area-inset-top, 0px))" }}
    //             className={`fixed right-4 z-50 h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
    //                 isOpen
    //                     ? "bg-night-700/10 text-night-700 dark:bg-cream-50/10 dark:text-cream-50"
    //                     : "bg-amber-400 text-night-700 shadow-lg dark:bg-amber-600 dark:text-cream-50"
    //             }`}
    //         >
    //             <span className="relative block h-4 w-5">
    //                 <span
    //                     className={`${line} ${
    //                         isOpen ? "top-[7px] rotate-45" : "top-0"
    //                     }`}
    //                 />
    //                 <span
    //                     className={`${line} top-[7px] ${
    //                         isOpen ? "opacity-0" : ""
    //                     }`}
    //                 />
    //                 <span
    //                     className={`${line} ${
    //                         isOpen ? "top-[7px] -rotate-45" : "top-[14px]"
    //                     }`}
    //                 />
    //             </span>

    //             {hasBadge && !isOpen && (
    //                 <span className="absolute top-0 left-0 h-3 w-3 rounded-full bg-red-500 border-2 border-cream-50 dark:border-night-800" />
    //             )}
    //         </button>

    //         {/* پنل تمام‌صفحه که از دل دکمه باز می‌شود */}
    //         <nav
    //             id="mobile-menu"
    //             style={{
    //                 clipPath: `circle(${
    //                     isOpen ? "150%" : "1.5rem"
    //                 } at ${ORIGIN})`,
    //                 paddingTop: "env(safe-area-inset-top, 0px)",
    //                 paddingBottom: "env(safe-area-inset-bottom, 0px)",
    //             }}
    //             className={`fixed inset-x-0 top-0 z-40 h-screen flex flex-col bg-cream-50 dark:bg-night-800 transition-[clip-path,visibility] duration-500 ease-in-out motion-reduce:transition-none ${
    //                 isOpen ? "visible" : "invisible"
    //             }`}
    //         >
    //             <div className="h-20 shrink-0 flex items-center gap-2 pr-20 pl-4 border-b border-night-700/10 dark:border-cream-50/10">
    //                 <Logo />
    //                 <Link
    //                     href="/"
    //                     onClick={close}
    //                 >
    //                     <p>صفحه اصلی</p>
    //                 </Link>
    //                 <div className="mr-auto">
    //                     <Theme />
    //                 </div>
    //             </div>

    //             <div className="flex-1 min-h-0 flex flex-col px-6 py-4">
    //                 <NavList
    //                     links={links}
    //                     badges={badges}
    //                     onNavigate={close}
    //                 />

    //                 <div className="mt-auto pt-4 border-t border-night-700/20 dark:border-cream-50/20">
    //                     <LogoutButton />
    //                 </div>
    //             </div>
    //         </nav>
    //     </div>
    // );
}

export default MobileMenu;
