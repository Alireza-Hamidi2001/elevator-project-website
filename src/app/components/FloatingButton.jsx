// دکمه شناور مشترک: در حالت عادی فقط یک دایره با آیکون است
// با هاور (یا فوکوس کیبورد) پس‌زمینه باز می‌شود و متن کنار آیکون ظاهر می‌شود

const VARIANTS = {
    primary: `bg-red-500 text-cream-50 shadow-red-500/30
        hover:bg-red-600 focus-visible:bg-red-600
        dark:bg-red-400 dark:text-night-950 dark:shadow-red-400/20
        dark:hover:bg-red-300 dark:focus-visible:bg-red-300`,
    dark: `bg-night-800 text-cream-50 shadow-night-950/30
        hover:bg-night-950 focus-visible:bg-night-950
        dark:bg-cream-50 dark:text-night-800 dark:shadow-black/40
        dark:hover:bg-white dark:focus-visible:bg-white`,
};

const LABEL_CLOSED = `max-w-0 pe-0 opacity-0
    group-hover:max-w-52 group-hover:pe-5 group-hover:opacity-100
    group-focus-visible:max-w-52 group-focus-visible:pe-5 group-focus-visible:opacity-100`;

const LABEL_OPEN = "max-w-52 pe-5 opacity-100";

export default function FloatingButton({
    icon: Icon,
    label,
    variant = "primary",
    expanded = false, // برای وقتی که می‌خواهیم متن بدون هاور هم باز بماند
    iconClassName = "",
    className = "",
    href, // اگر داده شود به‌جای button، یک لینک (a) رندر می‌شود
    ...props
}) {
    const Tag = href ? "a" : "button";

    return (
        <Tag
            {...(href ? { href } : { type: "button" })}
            aria-label={label}
            className={`group flex h-12 cursor-pointer items-center overflow-hidden rounded-full shadow-lg
                transition-all duration-500 ease-out
                hover:-translate-y-0.5 focus-visible:-translate-y-0.5
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500
                aria-busy:cursor-progress
                ${VARIANTS[variant]} ${className}`}
            {...props}
        >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center">
                <Icon
                    aria-hidden="true"
                    className={`text-xl ${iconClassName}`}
                />
            </span>

            <span
                aria-hidden="true"
                className={`overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-500 ease-out ${
                    expanded ? LABEL_OPEN : LABEL_CLOSED
                }`}
            >
                {label}
            </span>
        </Tag>
    );
}
