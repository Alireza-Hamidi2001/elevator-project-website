// app/dashboard/receipts/ReceiptListSkeleton.jsx
// اسکلت هم‌شکل با ReceiptCard؛ هم در loading.jsx و هم در Suspense صفحه استفاده می‌شود.

function Bar({ className = "" }) {
    return (
        <span
            className={`block animate-pulse rounded bg-cream-300/70 dark:bg-night-700 ${className}`}
        />
    );
}

export default function ReceiptListSkeleton({ rows = 5 }) {
    return (
        <div
            className="space-y-3 sm:space-y-4"
            aria-hidden="true"
        >
            <Bar className="h-7 w-36 rounded-full" />
            {Array.from({ length: rows }, (_, i) => (
                <div
                    key={i}
                    className="relative flex items-center gap-4 rounded-2xl border border-cream-300 bg-white px-4 py-4 dark:border-night-700 dark:bg-night-900"
                >
                    <Bar className="h-11 w-11 shrink-0 rounded-full sm:h-12 sm:w-12" />
                    <span className="flex-1 space-y-2">
                        <Bar className="h-4 w-40" />
                        <Bar className="h-3 w-56 max-w-full" />
                    </span>
                    <span className="hidden space-y-2 sm:block">
                        <Bar className="h-3 w-24" />
                        <Bar className="h-3 w-16" />
                    </span>
                </div>
            ))}
        </div>
    );
}
