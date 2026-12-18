// app/dashboard/receipts/new/NewReceiptSkeleton.jsx
// اسکلت هم‌شکل با ReceiptForm (دو کادر + دکمه‌ها)

function Bar({ className = "" }) {
    return (
        <span
            className={`block animate-pulse rounded bg-cream-300/70 dark:bg-night-700 ${className}`}
        />
    );
}

const SECTION =
    "rounded-2xl border border-cream-300 bg-amber-800/5 p-4 sm:p-5 space-y-4 dark:border-night-700 dark:bg-night-900/60";

export default function NewReceiptSkeleton() {
    return (
        <div
            className="space-y-4"
            aria-hidden="true"
        >
            <div className={SECTION}>
                <Bar className="h-4 w-20" />
                <Bar className="h-10 w-full rounded-lg" />
                <Bar className="h-10 w-full rounded-lg" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Bar
                            key={i}
                            className="h-14 rounded-lg"
                        />
                    ))}
                </div>
            </div>
            <div className={SECTION}>
                <Bar className="h-4 w-28" />
                <Bar className="h-10 w-full rounded-lg" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Bar
                            key={i}
                            className="h-10 rounded-lg"
                        />
                    ))}
                </div>
                <Bar className="h-10 w-full rounded-lg" />
                <Bar className="h-20 w-full rounded-lg" />
            </div>
            <div className="flex justify-end gap-3">
                <Bar className="h-9 w-20" />
                <Bar className="h-9 w-28" />
            </div>
        </div>
    );
}
