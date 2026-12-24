// app/dashboard/admin/register/page.jsx
import { almarai } from "@/app/_fonts/fonts";
import RegisterForm from "./RegisterForm";
import { getCurrentUserRole } from "@/_lib/services/profile-service";

export const metadata = {
    title: "ثبت‌نام",
    description: "ایجاد حساب کاربری جدید در درخشان آبادیس آسانبر",
};

export default async function page() {
    const currentRole = await getCurrentUserRole();

    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="w-full mx-auto max-w-5xl animate-[fadeInUp_350ms_ease-out] rounded-lg overflow-hidden text-night-700 dark:text-cream-50">
                <div>
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        ثبت نام
                    </h1>
                    <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                        برای ساخت حساب کاربری جدید اطلاعات فرم زیر را تکمیل
                        نمایید.
                    </p>
                </div>
                <RegisterForm currentRole={currentRole} />
            </div>
        </div>
    );
}
