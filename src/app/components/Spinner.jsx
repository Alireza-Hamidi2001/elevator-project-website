import SpinnerMini from "./SpinnerMini";

export function Spinner() {
    return (
        <div className="h-screen w-screen bg-black/20 dark:bg-white/20 backdrop-blur-sm flex gap-2 items-center justify-center">
            <SpinnerMini />
            <p className="ml-4 text-black dark:text-white">
                درحال بارگذاری، لطفا صبور باشید
            </p>
        </div>
    );
}
