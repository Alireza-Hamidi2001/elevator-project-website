// app/dashboard/admin/users/UserMenuItem.jsx
"use client";

import SpinnerMini from "@/app/components/SpinnerMini";

export default function UserMenuItem({
    icon: Icon,
    children,
    onClick,
    disabled,
    loading,
    danger,
    visible,
    index,
}) {
    return (
        <button
            type="button"
            role="menuitem"
            onClick={onClick}
            disabled={disabled}
            style={{
                transitionDelay: visible ? `${60 + index * 45}ms` : "0ms",
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm transition-[opacity,transform,background-color] duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                disabled
                    ? "cursor-not-allowed opacity-40 hover:bg-transparent dark:hover:bg-transparent"
                    : visible
                    ? "translate-x-0 opacity-100"
                    : "translate-x-2 opacity-0"
            } ${
                danger
                    ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    : "text-night-800 hover:bg-night-700/5 dark:text-cream-50 dark:hover:bg-cream-50/10"
            }`}
        >
            <span className="flex h-5 w-5 items-center justify-center">
                {loading ? (
                    <SpinnerMini />
                ) : (
                    <Icon className="h-4 w-4 opacity-80" />
                )}
            </span>
            {children}
        </button>
    );
}
