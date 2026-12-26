import Link from "next/link";
import { estedad } from "./_fonts/fonts";

const css = `
.lift-cab, .lift-weight, .lift-wheel, .door-l, .door-r, .arrow-up, .arrow-down {
    animation: 9s ease-in-out infinite;
}
.lift-cab { animation-name: cab; }
.lift-weight { animation-name: weight; }
.lift-wheel { animation-name: wheel; transform-origin: 155px 115px; }
.door-l { animation-name: door-l; }
.door-r { animation-name: door-r; }
.arrow-up { animation-name: arrow-up; opacity: 0; }
.arrow-down { animation-name: arrow-down; opacity: 0; }

@keyframes cab {
    0%, 10%, 95%, 100% { transform: translateY(0); }
    35%, 70% { transform: translateY(-100px); }
}
@keyframes weight {
    0%, 10%, 95%, 100% { transform: translateY(0); }
    35%, 70% { transform: translateY(100px); }
}
@keyframes wheel {
    0%, 10%, 95%, 100% { transform: rotate(0deg); }
    35%, 70% { transform: rotate(127deg); }
}
@keyframes door-l {
    0%, 37%, 68%, 100% { transform: translateX(0); }
    45%, 60% { transform: translateX(-34px); }
}
@keyframes door-r {
    0%, 37%, 68%, 100% { transform: translateX(0); }
    45%, 60% { transform: translateX(34px); }
}
@keyframes arrow-up {
    0%, 9%, 36%, 100% { opacity: 0; }
    10%, 35% { opacity: 1; }
}
@keyframes arrow-down {
    0%, 69%, 96%, 100% { opacity: 0; }
    70%, 95% { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
    .lift-cab, .lift-weight, .lift-wheel, .door-l, .door-r, .arrow-up, .arrow-down {
        animation: none;
    }
}
`;

function Elevator() {
    return (
        <svg
            viewBox="0 0 280 440"
            className="h-auto w-full max-w-[220px] sm:max-w-[280px] md:max-w-[340px]"
            aria-hidden="true"
        >
            <defs>
                <clipPath id="cable-clip">
                    <rect
                        x="0"
                        y="115"
                        width="280"
                        height="320"
                    />
                </clipPath>
                <clipPath id="door-clip">
                    <rect
                        x="72"
                        y="298"
                        width="76"
                        height="102"
                    />
                </clipPath>
            </defs>

            {/* نمایشگر طبقه */}
            <rect
                x="75"
                y="4"
                width="130"
                height="46"
                rx="8"
                className="fill-slate-900 dark:fill-black"
            />
            <text
                x="140"
                y="39"
                textAnchor="middle"
                direction="ltr"
                fontSize="32"
                fontFamily="monospace"
                fontWeight="700"
                letterSpacing="6"
                className="fill-amber-400"
            >
                404
            </text>
            <path
                d="M88 34 l8 -14 l8 14 z"
                className="arrow-up fill-amber-400"
            />
            <path
                d="M176 20 l8 14 l8 -14 z"
                className="arrow-down fill-amber-400"
            />

            {/* چاه و ریل‌ها */}
            <rect
                x="40"
                y="62"
                width="200"
                height="362"
                rx="4"
                strokeWidth="3"
                className="fill-slate-200 stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-700"
            />
            <path
                d="M50 64 V422 M170 64 V422 M230 64 V422"
                strokeWidth="3"
                strokeDasharray="22 4"
                className="stroke-slate-300 dark:stroke-slate-800"
            />

            {/* وزنه تعادل */}
            <g clipPath="url(#cable-clip)">
                <g className="lift-weight">
                    <line
                        x1="200"
                        y1="-100"
                        x2="200"
                        y2="180"
                        strokeWidth="2"
                        className="stroke-slate-600 dark:stroke-slate-400"
                    />
                    <rect
                        x="187"
                        y="180"
                        width="26"
                        height="62"
                        rx="3"
                        className="fill-slate-500 dark:fill-slate-600"
                    />
                    <path
                        d="M187 196 h26 M187 211 h26 M187 226 h26"
                        strokeWidth="2"
                        className="stroke-slate-300 dark:stroke-slate-800"
                    />
                </g>
            </g>

            {/* کابین */}
            <g clipPath="url(#cable-clip)">
                <g className="lift-cab">
                    <line
                        x1="110"
                        y1="-100"
                        x2="110"
                        y2="280"
                        strokeWidth="2"
                        className="stroke-slate-600 dark:stroke-slate-400"
                    />
                    <rect
                        x="60"
                        y="280"
                        width="100"
                        height="132"
                        rx="6"
                        className="fill-slate-700 dark:fill-slate-500"
                    />
                    <rect
                        x="94"
                        y="286"
                        width="32"
                        height="6"
                        rx="3"
                        className="fill-amber-300"
                    />
                    <rect
                        x="72"
                        y="298"
                        width="76"
                        height="102"
                        className="fill-amber-100"
                    />
                    <text
                        x="110"
                        y="366"
                        textAnchor="middle"
                        fontSize="48"
                        fontWeight="700"
                        className="fill-slate-700"
                    >
                        ؟
                    </text>
                    <g clipPath="url(#door-clip)">
                        <g className="door-l">
                            <rect
                                x="72"
                                y="298"
                                width="38"
                                height="102"
                                className="fill-slate-300 dark:fill-slate-300"
                            />
                            <line
                                x1="109"
                                y1="298"
                                x2="109"
                                y2="400"
                                strokeWidth="2"
                                className="stroke-slate-500"
                            />
                        </g>
                        <g className="door-r">
                            <rect
                                x="110"
                                y="298"
                                width="38"
                                height="102"
                                className="fill-slate-300 dark:fill-slate-300"
                            />
                            <line
                                x1="111"
                                y1="298"
                                x2="111"
                                y2="400"
                                strokeWidth="2"
                                className="stroke-slate-500"
                            />
                        </g>
                    </g>
                </g>
            </g>

            {/* فلکه موتور */}
            <g className="lift-wheel">
                <circle
                    cx="155"
                    cy="115"
                    r="45"
                    fill="none"
                    strokeWidth="7"
                    className="stroke-amber-500"
                />
                <path
                    d="M155 72 V158 M112 115 H198"
                    strokeWidth="4"
                    className="stroke-amber-500"
                />
                <circle
                    cx="155"
                    cy="115"
                    r="10"
                    className="fill-slate-800 dark:fill-slate-200"
                />
            </g>

            <rect
                x="30"
                y="424"
                width="220"
                height="10"
                rx="2"
                className="fill-slate-400 dark:fill-slate-700"
            />
        </svg>
    );
}

export default function NotFound() {
    return (
        <main
            dir="rtl"
            className={`${estedad.className} flex h-screen overflow-hidden w-full flex-col bg-slate-100 px-6 py-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100`}
        >
            <style>{css}</style>

            {/* <header className="mx-auto w-full max-w-5xl border-b border-slate-300 pb-4 text-center text-lg font-bold md:text-right dark:border-slate-800">
                درخشان آبادیس آسانبر
            </header> */}

            <section className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 py-8 md:grid-cols-2">
                <div className="flex flex-col items-center text-center md:items-start md:text-right">
                    <h1 className="text-3xl font-extrabold leading-relaxed sm:text-4xl lg:text-5xl lg:leading-snug">
                        این طبقه وجود ندارد
                    </h1>
                    <p
                        className={`${estedad.className} mt-4 max-w-md leading-8 text-slate-600 dark:text-slate-400`}
                    >
                        صفحه‌ای که دنبالش هستید پیدا نشد. ممکن است نشانی اشتباه
                        باشد یا صفحه جابه‌جا شده باشد.
                    </p>
                    <Link
                        href="/"
                        className="mt-8 inline-flex items-center gap-3 rounded-full bg-amber-400 py-2 pe-6 ps-2 font-bold text-slate-900 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
                    >
                        <span className="grid size-10 place-items-center rounded-full bg-slate-900 text-amber-400">
                            <svg
                                viewBox="0 0 24 24"
                                className="size-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6" />
                            </svg>
                        </span>
                        بازگشت به خانه
                    </Link>
                </div>

                <div className="flex justify-center">
                    <Elevator />
                </div>
            </section>
        </main>
    );
}
