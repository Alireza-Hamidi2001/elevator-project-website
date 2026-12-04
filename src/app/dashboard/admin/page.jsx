import ProfileCard from "@/app/components/ProfileCard";
import { getCurrentProfile } from "@/lib/profile";
import { getAdminStats } from "@/lib/adminStats";

async function page() {
    const profile = await getCurrentProfile();
    // برای کاربر عادی هیچ کوئری‌ای زده نمی‌شود
    const adminStats = profile?.role === "admin" ? await getAdminStats() : null;

    return (
        <div className="py-6 px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <ProfileCard profile={profile} adminStats={adminStats} />
        </div>
    );
}

export default page;