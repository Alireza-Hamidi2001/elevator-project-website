// app/dashboard/edit/page.jsx
import EditProfilePageContent from "./EditProfilePageContent";
import { almarai } from "@/app/_fonts/fonts";

export const metadata = { title: "ویرایش پروفایل" };

export default function EditProfilePage() {
    return (
        <div className="overflow-auto py-6 px-4 sm:px-6 text-night-700 dark:text-cream-50 min-h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div className="w-full mx-auto max-w-5xl animate-[fadeInUp_350ms_ease-out] rounded-lg overflow-hidden text-night-700 dark:text-cream-50">
                <div>
                    <div>
                        <h1
                            className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                        >
                            ویرایش
                        </h1>
                        <p className="mt-1 text-sm text-night-700/60 dark:text-cream-50/60">
                            اطلاعات کاربری خود را بروز کنید
                        </p>
                    </div>

                    <EditProfilePageContent />
                </div>
            </div>
        </div>
    );
}
