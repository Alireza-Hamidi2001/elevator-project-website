import { Fallback } from "@/app/components/Fallback";

export default function Loading() {
    return (
        <div className="h-screen w-screen flex items-center justify-center">
            <Fallback message="درحال بارگذاری صفحه داشبورد" />;
        </div>
    );
}
