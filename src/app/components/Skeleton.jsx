// components/Skeleton.jsx
export default function Skeleton({
    variant = "rect",
    width = "100%",
    height = 16,
    animation = "shimmer",
    className = "",
    style = {},
}) {
    // در حالت shimmer پس‌زمینه را گرادیان مدیریت می‌کند
    const base = animation === "shimmer" ? "" : "bg-gray-200 dark:bg-gray-600";

    const animClass =
        animation === "pulse"
            ? "animate-pulse"
            : animation === "shimmer"
            ? "shimmer"
            : "";

    const shape =
        variant === "circle"
            ? "rounded-full"
            : variant === "text"
            ? "rounded"
            : "rounded-md";

    return (
        <div
            className={`${base} ${animClass} ${shape} ${className}`}
            style={{ width, height, ...style }}
        />
    );
}
