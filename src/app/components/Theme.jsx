"use client";

import { useState, useEffect } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "@wrksz/themes/client";
import { FaRegMoon } from "react-icons/fa";
import { LuSunDim } from "react-icons/lu";

function Theme() {
    const [mounted, setMounted] = useState(false);
    const { resolvedTheme, setTheme } = useTheme();

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="w-9 h-9" />;
    }

    const isDark = resolvedTheme === "dark";

    const toggleTheme = (event) => {
        const next = isDark ? "light" : "dark";
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        // مرورگر پشتیبانی نمی‌کند یا کاربر انیمیشن نمی‌خواهد
        if (!document.startViewTransition || reduceMotion) {
            setTheme(next);
            return;
        }

        // مرکز دکمه و شعاعی که تا دورترین گوشه صفحه برسد
        const rect = event.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );

        const root = document.documentElement;
        root.dataset.themeTransition = "";

        const transition = document.startViewTransition(() => {
            // کلاس باید همین لحظه عوض شود تا مرورگر از تم جدید عکس بگیرد
            root.classList.toggle("dark", next === "dark");
            root.style.colorScheme = next;
            flushSync(() => setTheme(next));
        });

        transition.ready
            .then(() => {
                root.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${radius}px at ${x}px ${y}px)`,
                        ],
                    },
                    {
                        duration: 600,
                        easing: "ease-in-out",
                        pseudoElement: "::view-transition-new(root)",
                    },
                );
            })
            .catch(() => {});

        transition.finished.finally(() => {
            delete root.dataset.themeTransition;
        });
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "روشن کردن تم" : "تاریک کردن تم"}
            className="cursor-pointer w-9 h-9 rounded-full flex items-center justify-center hover:bg-night-700/5 dark:hover:bg-cream-50/10"
        >
            {isDark ? (
                <LuSunDim className="w-5 h-5" />
            ) : (
                <FaRegMoon className="w-5 h-5" />
            )}
        </button>
    );
}

export default Theme;
