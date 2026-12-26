import { estedad } from "./_fonts/fonts";

const css = `
.ld-cab, .ld-weight, .ld-wheel {
    animation: 2.2s ease-in-out infinite alternate;
}
.ld-cab { animation-name: ld-cab; }
.ld-weight { animation-name: ld-weight; }
.ld-wheel { animation-name: ld-wheel; transform-origin: 130px 100px; }
.ld-floor { opacity: .2; animation: 2.2s step-end infinite alternate; }
.ld-f1 { animation-name: ld-f1; }
.ld-f2 { animation-name: ld-f2; }
.ld-f3 { animation-name: ld-f3; }
.ld-f4 { animation-name: ld-f4; }

@keyframes ld-cab { to { transform: translateY(-160px); } }
@keyframes ld-weight { to { transform: translateY(160px); } }
@keyframes ld-wheel { to { transform: rotate(229deg); } }
@keyframes ld-f1 { 0% { opacity: 1; } 30%, 100% { opacity: .2; } }
@keyframes ld-f2 { 0% { opacity: .2; } 30% { opacity: 1; } 50%, 100% { opacity: .2; } }
@keyframes ld-f3 { 0% { opacity: .2; } 50% { opacity: 1; } 70%, 100% { opacity: .2; } }
@keyframes ld-f4 { 0% { opacity: .2; } 70%, 100% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
    .ld-cab, .ld-weight, .ld-wheel, .ld-floor { animation: none; }
    .ld-f1 { opacity: 1; }
}
`;

export default function Loading() {
    return (
        <div
            dir="rtl"
            role="status"
            className={`${estedad.className} flex h-dvh w-full flex-col items-center justify-center gap-6 overflow-hidden bg-white px-6 text-slate-900 dark:bg-black dark:text-slate-100`}>
            <style>{css}</style>

            <svg
                viewBox="0 0 240 420"
                className="h-[min(55dvh,420px)] w-auto max-w-full"
                aria-hidden="true">
                <defs>
                    <clipPath id="ld-clip">
                        <rect x="0" y="100" width="240" height="320" />
                    </clipPath>
                </defs>

                {/* نمایشگر طبقه */}
                <rect
                    x="50"
                    y="4"
                    width="140"
                    height="40"
                    rx="8"
                    className="fill-slate-900 dark:fill-slate-900"
                />
                <g
                    fontSize="24"
                    fontFamily="monospace"
                    fontWeight="700"
                    textAnchor="middle"
                    className="fill-amber-400">
                    <text x="75" y="32" className="ld-floor ld-f1">
                        1
                    </text>
                    <text x="105" y="32" className="ld-floor ld-f2">
                        2
                    </text>
                    <text x="135" y="32" className="ld-floor ld-f3">
                        3
                    </text>
                    <text x="165" y="32" className="ld-floor ld-f4">
                        4
                    </text>
                </g>

                {/* چاه و ریل‌ها */}
                <rect
                    x="30"
                    y="54"
                    width="180"
                    height="356"
                    rx="4"
                    strokeWidth="3"
                    className="fill-slate-100 stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-800"
                />
                <path
                    d="M40 56 V408 M140 56 V408 M200 56 V408"
                    strokeWidth="3"
                    strokeDasharray="22 4"
                    className="stroke-slate-300 dark:stroke-slate-800"
                />

                <g clipPath="url(#ld-clip)">
                    {/* وزنه تعادل */}
                    <g className="ld-weight">
                        <line
                            x1="170"
                            y1="-100"
                            x2="170"
                            y2="150"
                            strokeWidth="2"
                            className="stroke-slate-500"
                        />
                        <rect
                            x="158"
                            y="150"
                            width="24"
                            height="50"
                            rx="3"
                            className="fill-slate-500 dark:fill-slate-600"
                        />
                    </g>
                </g>

                <g clipPath="url(#ld-clip)">
                    {/* کابین */}
                    <g className="ld-cab">
                        <line
                            x1="90"
                            y1="-100"
                            x2="90"
                            y2="306"
                            strokeWidth="2"
                            className="stroke-slate-500"
                        />
                        <rect
                            x="50"
                            y="306"
                            width="80"
                            height="96"
                            rx="5"
                            className="fill-slate-700 dark:fill-slate-500"
                        />
                        <rect
                            x="78"
                            y="311"
                            width="24"
                            height="5"
                            rx="2.5"
                            className="fill-amber-300"
                        />
                        <rect
                            x="58"
                            y="321"
                            width="31"
                            height="73"
                            className="fill-slate-300"
                        />
                        <rect
                            x="91"
                            y="321"
                            width="31"
                            height="73"
                            className="fill-slate-300"
                        />
                    </g>
                </g>

                {/* فلکه موتور */}
                <g className="ld-wheel">
                    <circle
                        cx="130"
                        cy="100"
                        r="40"
                        fill="none"
                        strokeWidth="6"
                        className="stroke-amber-500"
                    />
                    <path
                        d="M130 62 V138 M92 100 H168"
                        strokeWidth="4"
                        className="stroke-amber-500"
                    />
                    <circle
                        cx="130"
                        cy="100"
                        r="9"
                        className="fill-slate-800 dark:fill-slate-200"
                    />
                </g>
            </svg>

            <div className="text-center">
                <p className="text-lg font-bold sm:text-xl">در حال بارگذاری…</p>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    درخشان آبادیس آسانبر
                </p>
            </div>
        </div>
    );
}
