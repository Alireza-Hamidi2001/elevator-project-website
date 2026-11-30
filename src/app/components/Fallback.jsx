import SpinnerMini from "./SpinnerMini";

export function Fallback({ message }) {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="h-[10rem] text-night-700 dark:text-cream-50 rounded-sm border border-amber-800/30 dark:border-night-700 bg-amber-800/5 dark:bg-night-800 flex items-center gap-4 justify-center">
                <SpinnerMini />
                <span className="text-night-700 dark:text-cream-50">
                    {message}
                </span>
            </div>
        </div>
    );
}
