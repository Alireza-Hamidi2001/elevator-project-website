// app/dashboard/_ui/charts.jsx
// نمودارها روی سرور و با SVG/CSS ساخته می‌شوند → هیچ کتابخانه‌ی نمودار (recharts) در باندل کلاینت نیست.
// حرکت‌ها در dashboard.css هستند. Tooltip با CSS (hover و focus، یعنی روی موبایل با لمس).
import { Count, MUTED, STRONG, nf, nfCompact } from "./primitives";

/* ───────── دونات ───────── */
const R = 40;
const C = 2 * Math.PI * R;

/**
 * segments: [{ key, label, value, color }]
 * centerValue: عدد (با شمارنده) یا متن
 */
export function DonutChart({
    segments,
    centerValue,
    centerSuffix = "",
    centerLabel,
    className = "w-44 sm:w-48",
}) {
    const live = segments.filter((s) => s.value > 0);
    const total = live.reduce((n, s) => n + s.value, 0);
    const gap = live.length > 1 ? 2 : 0;
    let acc = 0;

    return (
        <div className={`relative mx-auto aspect-square ${className}`}>
            <svg
                viewBox="0 0 100 100"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
            >
                <circle
                    cx="50"
                    cy="50"
                    r={R}
                    fill="none"
                    strokeWidth="11"
                    className="stroke-night-700/10 dark:stroke-cream-50/10"
                />
                {live.map((s, i) => {
                    const len = Math.max(0.5, (s.value / total) * C - gap);
                    const offset = (acc / total) * C;
                    acc += s.value;
                    return (
                        <circle
                            key={s.key}
                            cx="50"
                            cy="50"
                            r={R}
                            fill="none"
                            stroke={s.color}
                            strokeWidth="11"
                            strokeDasharray={`${len} ${C - len}`}
                            strokeDashoffset={-offset}
                            className="dash-donut"
                            style={{ "--i": i }}
                        >
                            <title>{`${s.label}: ${nf.format(s.value)}`}</title>
                        </circle>
                    );
                })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={`text-2xl font-bold leading-none ${STRONG}`}>
                    {typeof centerValue === "number" ? (
                        <Count value={centerValue} />
                    ) : (
                        centerValue
                    )}
                    {centerSuffix}
                </span>
                {centerLabel && (
                    <span className={`mt-1.5 text-xs ${MUTED}`}>
                        {centerLabel}
                    </span>
                )}
            </div>
        </div>
    );
}

/** راهنمای نمودار: هر ردیف یک رنگ + برچسب + مقدار */
export function Legend({
    items,
    formatValue = (v) => nf.format(v),
    className = "",
}) {
    return (
        <ul className={`space-y-2 text-xs ${className}`}>
            {items.map((it) => (
                <li
                    key={it.key}
                    className={`flex items-center gap-2 ${MUTED}`}
                >
                    <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: it.color }}
                    />
                    <span className="truncate">{it.label}</span>
                    <span className={`ms-auto font-semibold ${STRONG}`}>
                        {formatValue(it.value)}
                    </span>
                </li>
            ))}
        </ul>
    );
}

/* ───────── نوار انباشته (وضعیت پیش‌فاکتورها) ───────── */
export function StackedBar({ items }) {
    const total = items.reduce((n, x) => n + x.value, 0);
    return (
        <div className="dash-grow-x flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-night-700/10 dark:bg-cream-50/10">
            {total > 0 &&
                items
                    .filter((x) => x.value > 0)
                    .map((x) => (
                        <span
                            key={x.key}
                            title={`${x.label}: ${nf.format(x.value)}`}
                            className="h-full first:rounded-s-full last:rounded-e-full"
                            style={{
                                width: `${(x.value / total) * 100}%`,
                                background: x.color,
                            }}
                        />
                    ))}
        </div>
    );
}

/* ───────── نمودار ستونی ماهانه (دو سری) ───────── */
/**
 * months: [{ index, label, ...values }]   series: [{ key, label, color }]
 * ماه اول سمت راست است (چون RTL است و flex خودش جهت را رعایت می‌کند).
 */
export function MonthlyBars({ months, series }) {
    const max = Math.max(
        1,
        ...months.flatMap((m) => series.map((s) => m[s.key])),
    );
    const n = months.length;

    return (
        <div>
            <div className="relative h-60 sm:h-72">
                <div className="absolute inset-x-0 bottom-0 top-4">
                    {[1, 0.5, 0].map((t) => (
                        <div
                            key={t}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-night-700/15 dark:border-cream-50/15"
                            style={{ bottom: `${t * 100}%` }}
                        >
                            {t > 0 && (
                                <span
                                    className={`absolute -top-4 start-0 text-[10px] ${MUTED}`}
                                >
                                    {nfCompact.format(max * t)}
                                </span>
                            )}
                        </div>
                    ))}

                    <div className="absolute inset-0 flex items-end gap-1 sm:gap-2">
                        {months.map((m, i) => {
                            const align =
                                i < 3
                                    ? "start-0"
                                    : i >= n - 3
                                    ? "end-0"
                                    : "left-1/2 -translate-x-1/2";
                            return (
                                <div
                                    key={m.index}
                                    tabIndex={0}
                                    aria-label={`${m.label}: ${series
                                        .map(
                                            (s) =>
                                                `${s.label} ${nf.format(
                                                    m[s.key],
                                                )}`,
                                        )
                                        .join("، ")}`}
                                    className="group relative flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 rounded-md outline-none transition-colors hover:bg-amber-800/5 focus-visible:bg-amber-800/10 dark:hover:bg-cream-50/5 dark:focus-visible:bg-cream-50/10"
                                >
                                    {series.map((s) => {
                                        const v = m[s.key];
                                        const h =
                                            v > 0
                                                ? Math.max(3, (v / max) * 100)
                                                : 0;
                                        return (
                                            <div
                                                key={s.key}
                                                className="dash-grow-y max-w-4 min-w-0 flex-1 rounded-t-md"
                                                style={{
                                                    height: `${h}%`,
                                                    background: s.color,
                                                    "--i": i,
                                                }}
                                            />
                                        );
                                    })}

                                    <div
                                        role="tooltip"
                                        className={`pointer-events-none absolute bottom-full z-20 mb-1 w-44 rounded-xl border border-amber-800/25 bg-white p-2.5 text-xs opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-night-700 dark:bg-night-800 ${align}`}
                                    >
                                        <p
                                            className={`mb-1.5 font-bold ${STRONG}`}
                                        >
                                            {m.label}
                                        </p>
                                        {series.map((s) => (
                                            <p
                                                key={s.key}
                                                className={`flex items-center gap-2 ${MUTED}`}
                                            >
                                                <span
                                                    className="h-2 w-2 shrink-0 rounded-full"
                                                    style={{
                                                        background: s.color,
                                                    }}
                                                />
                                                <span className="truncate">
                                                    {s.label}
                                                </span>
                                                <span
                                                    className={`ms-auto font-semibold ${STRONG}`}
                                                >
                                                    {nf.format(m[s.key])}
                                                </span>
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* برچسب ماه‌ها: روی موبایل عمودی تا همه جا شوند */}
            <div
                className="mt-2 flex gap-1 sm:gap-2"
                aria-hidden="true"
            >
                {months.map((m) => (
                    <div
                        key={m.index}
                        className="min-w-0 flex-1 text-center"
                    >
                        <span
                            className={`mx-auto block text-[10px] md:text-[11px] [writing-mode:vertical-rl] md:[writing-mode:horizontal-tb] ${MUTED}`}
                        >
                            {m.label}
                        </span>
                    </div>
                ))}
            </div>

            <ul
                className={`mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs ${MUTED}`}
            >
                {series.map((s) => (
                    <li
                        key={s.key}
                        className="flex items-center gap-2"
                    >
                        <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: s.color }}
                        />
                        {s.label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
