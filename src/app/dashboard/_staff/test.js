import Link from "next/link";
import { Avatar } from "../_ui/primitives";

function Test() {
    return (
        <ul>
            <li>
                <Link
                    href="/dashboard/users/test-id"
                    className="flex h-16 items-center gap-3 rounded-xl border px-3 border-amber-800/15 bg-white/70 dark:border-night-700 dark:bg-night-900/60 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-amber-600 dark:hover:bg-night-900">
                    <Avatar src={null} name="alireza" tone="danger" />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-medium text-night-900 dark:text-cream-50">
                                alireza
                            </p>
                            <span
                                className="shrink-0 text-[0.6rem] text-center text-red-600 dark:text-red-300"
                                title="۵۰۰٬۰۰۰ ریال">
                                ۵۰۰ هزار
                                <br />
                                (ریال)
                            </span>
                        </div>
                        <div className="mt-2.5 h-1.5 rounded-full bg-night-700/10 dark:bg-cream-50/10">
                            <div
                                className="dash-grow-x h-full rounded-full bg-red-500"
                                style={{
                                    width: "70%",
                                    "--i": 0,
                                }}
                            />
                        </div>
                    </div>
                </Link>
            </li>
        </ul>
    );
}

export default Test;
