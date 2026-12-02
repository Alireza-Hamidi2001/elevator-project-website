//components/ContactModal.jsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
    FaHeadset,
    FaTimes,
    FaArrowLeft,
    FaTelegramPlane,
} from "react-icons/fa";
import { almarai, estedad } from "../_fonts/fonts";

// ────────────────────────────────────────────────────────
// TODO: آدرس‌ها و آیدی‌ها فرضی هستند؛ بعد از پیدا کردن آدرس واقعی جایگزین شوند
// آیکون تلگرام از react-icons است؛ آیکون ایتا و بله از پوشه public
// ────────────────────────────────────────────────────────
const CONTACTS = [
    {
        id: "telegram",
        label: "تلگرام",
        value: "@abadis_support",
        href: "https://t.me/abadis_support",
        Icon: FaTelegramPlane,
    },
    {
        id: "eitaa",
        label: "ایتا",
        value: "@abadis_support",
        href: "https://eitaa.com/abadis_support",
        image: "/eita.png",
    },
    {
        id: "bale",
        label: "بله",
        value: "@abadis_support",
        href: "https://ble.ir/abadis_support",
        image: "/bale.png",
    },
];

const BOX =
    "border border-amber-800/30 bg-amber-800/5 dark:border-night-700 dark:bg-night-800";

function ContactModal({ isOpen, onClose }) {
    const closeRef = useRef(null);

    // بستن با Escape + قفل اسکرول + فوکوس روی دکمه بستن
    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        // کمی تأخیر؛ چون المان تازه در حال ظاهر شدن است
        const focusTimer = setTimeout(
            () => closeRef.current?.focus({ preventScroll: true }),
            80,
        );

        return () => {
            clearTimeout(focusTimer);
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    // مودال همیشه در DOM است و فقط با کلاس‌های تیلویند باز و بسته می‌شود
    // تا هم انیمیشن ورود و هم انیمیشن خروج داشته باشد
    return (
        <div
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="راه‌های ارتباطی"
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-[opacity,visibility] duration-300 ${
                isOpen
                    ? "visible opacity-100"
                    : "pointer-events-none invisible opacity-0"
            }`}
        >
            {/* پس‌زمینه تیره */}
            <div
                onClick={onClose}
                className="absolute inset-0 bg-night-950/60 backdrop-blur-sm"
            />

            {/* پنل */}
            <div
                className={`${
                    estedad.className
                } relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-amber-800/30 bg-white shadow-2xl shadow-night-950/25 transition-all dark:border-night-700 dark:bg-night-900 dark:shadow-black/60 ${
                    isOpen
                        ? "translate-y-0 scale-100 duration-500 ease-[cubic-bezier(.2,.9,.3,1.2)]"
                        : "translate-y-8 scale-95 duration-300 ease-in"
                }`}
            >
                {/* بنر */}
                <div className="relative h-24 overflow-hidden bg-linear-to-l from-violet-200 via-pink-100 to-sky-200 dark:from-violet-900/50 dark:via-fuchsia-900/30 dark:to-sky-900/50">
                    <div
                        aria-hidden="true"
                        className={`absolute -top-10 right-8 h-32 w-52 rounded-full bg-white/70 blur-2xl dark:bg-white/10 ${
                            isOpen ? "animate-pulse" : ""
                        }`}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -bottom-12 left-1/3 h-28 w-60 rounded-full bg-white/60 blur-2xl dark:bg-white/10"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -top-6 left-6 h-24 w-40 rounded-full bg-pink-200/70 blur-2xl dark:bg-fuchsia-400/20"
                    />

                    {/* دکمه بستن */}
                    <button
                        ref={closeRef}
                        onClick={onClose}
                        aria-label="بستن"
                        className={`absolute left-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${BOX} text-night-700/70 transition-all duration-300 hover:rotate-90 hover:border-red-500/50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-cream-50/70 dark:hover:text-red-400`}
                    >
                        <FaTimes
                            className="text-base"
                            aria-hidden="true"
                        />
                    </button>
                </div>

                {/* آیکون هدر (روی بنر) */}
                <div
                    className={`relative mx-auto -mt-10 w-fit rounded-3xl bg-white p-1.5 transition-all duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] dark:bg-night-900 ${
                        isOpen
                            ? "scale-100 opacity-100 delay-200"
                            : "scale-50 opacity-0 delay-0"
                    }`}
                >
                    <div
                        className={`relative flex h-18 w-18 items-center justify-center rounded-2xl ${BOX}`}
                    >
                        <FaHeadset
                            className="text-3xl text-amber-600 dark:text-amber-400"
                            aria-hidden="true"
                        />

                        {/* نقطه‌ی «در دسترس» */}
                        <span
                            aria-hidden="true"
                            className="absolute bottom-1.5 left-1.5 flex h-3.5 w-3.5"
                        >
                            <span
                                className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400/70 motion-reduce:hidden ${
                                    isOpen ? "animate-ping" : ""
                                }`}
                            />
                            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-night-800" />
                        </span>
                    </div>
                </div>

                {/* عنوان */}
                <div className="px-6 pb-5 pt-4 text-center sm:px-8">
                    <h2
                        className={`${almarai.className} text-xl font-bold text-night-900 sm:text-2xl dark:text-cream-50`}
                    >
                        با ما در تماس باشید
                    </h2>
                    <p className="mt-2 text-sm text-night-700/60 dark:text-cream-50/60">
                        از طریق یکی از پیام‌رسان‌های زیر برایمان پیام بگذارید
                    </p>
                </div>

                <div className="mx-6 h-px bg-linear-to-l from-transparent via-night-700/10 to-transparent sm:mx-8 dark:via-cream-50/10" />

                {/* راه‌های ارتباطی */}
                <ul className="space-y-3 px-5 pb-6 pt-5 sm:px-6">
                    {CONTACTS.map((item, i) => {
                        const Icon = item.Icon;

                        return (
                            <li
                                key={item.id}
                                className={`transition-all duration-500 ease-out ${
                                    isOpen
                                        ? "translate-y-0 opacity-100"
                                        : "translate-y-4 opacity-0"
                                }`}
                                style={{
                                    transitionDelay: isOpen
                                        ? `${250 + i * 90}ms`
                                        : "0ms",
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
                    })}
                </ul>
            </div>
        </div>
    );
}

export default ContactModal;
