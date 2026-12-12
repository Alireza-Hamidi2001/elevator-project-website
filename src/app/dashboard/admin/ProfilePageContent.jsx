// app/dashboard/ProfilePageContent.jsx
import ProfileCard from "@/app/components/ProfileCard";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { getAdminStats } from "@/_lib/services/admin-service";

export default async function ProfilePageContent({ searchParams }) {
    const { year } = await searchParams;
    const profile = await getCurrentProfile();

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
