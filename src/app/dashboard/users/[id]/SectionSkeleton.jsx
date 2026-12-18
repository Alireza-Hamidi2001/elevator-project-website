// app/dashboard/users/[id]/SectionSkeleton.jsx
// اسکلت ساده‌ی یک بخش صفحه‌ی کاربر (تا آماده شدن داده، هدر صفحه فوراً دیده می‌شود)

function Bar({ className = "" }) {
    return (
        <span
            className={`block animate-pulse rounded bg-cream-300/70 dark:bg-night-700 ${className}`}
        />
    );
}

export default function SectionSkeleton({ rows = 3, cards = false }) {
    return (
        <section
            aria-hidden="true"
            className="space-y-4 rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800"
        >
            <Bar className="h-5 w-32" />
            {cards ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {Array.from({ length: 3 }, (_, i) => (
                        <Bar
                            key={i}
                            className="h-[74px] rounded-xl"
                        />
                    ))}
                </div>
            ) : (
                <div className="space-y-3">
                    {Array.from({ length: rows }, (_, i) => (
                        <Bar
                            key={i}
                            className="h-16 rounded-2xl"
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
