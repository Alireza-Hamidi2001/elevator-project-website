// app/components/FloatingField.jsx
"use client";

export default function FloatingField({
    label,
    required = false,
    hasValue = false,
    focused = false,
    error = null,
    unit = null,
    as = "input",
    children,
}) {
    const isFloating = focused || hasValue;

    return (
        <div className="relative">
            {children}
            <span
                className={`
                    pointer-events-none absolute right-3 transition-all duration-200
                    ${
                        isFloating
                            ? "top-0 -translate-y-1/2 text-[10px] bg-white dark:bg-night-900 px-1.5 text-amber-600 dark:text-amber-400"
                            : as === "textarea"
                            ? "top-4 -translate-y-1/2 text-sm text-night-700/50 dark:text-cream-50/50"
                            : "top-1/2 -translate-y-1/2 text-sm text-night-700/50 dark:text-cream-50/50"
                    }
                    ${error ? "!text-red-500 dark:!text-red-400" : ""}
                `}
            >
                {label}
                {required && (
                    <span className="text-amber-600 dark:text-amber-500 mr-0.5">
                        *
                    </span>
                )}
                {unit && (
                    <span className="text-[0.7em] opacity-70 mr-1">
                        ({unit})
                    </span>
                )}
            </span>
        </div>
    );
}
