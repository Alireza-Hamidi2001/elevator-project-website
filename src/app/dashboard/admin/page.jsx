import ProfileCard from "@/app/components/ProfileCard";
import { getCurrentProfile } from "@/lib/profile";
import { getAdminStats } from "@/lib/adminStats";

// searchParams در Next 15 یک Promise است (در نسخه‌های قبل‌تر هم await مشکلی ندارد)
async function page({ searchParams }) {
    const { year } = await searchParams;
    const profile = await getCurrentProfile();

    // فقط برای ادمین اجرا می‌شود؛ برای کاربر عادی هیچ کوئری‌ای زده نمی‌شود.
    // year فقط یک ورودی خام است و داخل getAdminStats اعتبارسنجی می‌شود.
    const adminStats =
        profile?.role === "admin" ? await getAdminStats({ year }) : null;

    return (
        <div className="relative py-6 px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <ProfileCard
                profile={profile}
                adminStats={adminStats}
            />
        </div>
    );
}

export default page;
