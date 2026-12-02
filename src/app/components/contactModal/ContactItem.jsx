// components/ContactItem.jsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { almarai } from "../../_fonts/fonts";
import { BOX } from "./contacts";

export default function ContactItem({ item, index, isOpen }) {
    const Icon = item.Icon;

    return (
        <li
            className={`transition-all duration-500 ease-out ${
                isOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{
                transitionDelay: isOpen ? `${250 + index * 90}ms` : "0ms",
            }}
        >
            <Link
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl ${BOX} p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-800/60 hover:shadow-lg hover:shadow-amber-800/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:hover:border-amber-400/40 dark:hover:shadow-black/40`}
            >
                {/* درخششی که هنگام هاور از روی کارت رد می‌شود */}
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-1/3 translate-x-full -skew-x-12 bg-linear-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-out group-hover:-translate-x-[400%] dark:via-cream-50/10"
                />

                {/* آیکون / لوگو */}
                <span
                    className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${BOX} transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}
                >
                    {item.image ? (
                        <Image
                            src={item.image}
                            alt=""
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded-md object-contain"
                        />
                    ) : (
                        <Icon
                            aria-hidden="true"
                            className="text-3xl text-sky-500"
                        />
                    )}
                </span>

                {/* متن */}
                <span className="relative flex min-w-0 flex-1 flex-col text-right">
                    <span
                        className={`${almarai.className} text-sm font-bold text-night-900 sm:text-base dark:text-cream-50`}
                    >
                        {item.label}
                    </span>
                    <span
                        dir="ltr"
                        className="mt-0.5 truncate text-right text-xs text-night-700/60 transition-colors duration-300 group-hover:text-night-900 sm:text-sm dark:text-cream-50/55 dark:group-hover:text-cream-50"
                    >
                        {item.value}
                    </span>
                </span>

                {/* فلش: هنگام هاور به سمت چپ می‌لغزد */}
                <FaArrowLeft
                    aria-hidden="true"
                    className="relative shrink-0 text-sm text-night-700/30 transition-all duration-300 group-hover:-translate-x-1.5 group-hover:text-amber-700 dark:text-cream-50/30 dark:group-hover:text-amber-400"
                />
            </Link>
        </li>
    );
}
