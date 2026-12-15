// app/dashboard/page.jsx
import ProfileCard from "@/app/components/ProfileCard";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { getAdminStats } from "@/_lib/services/admin-service";
import { getCommercialStats } from "@/_lib/services/commercial-service";
import { redirect } from "next/navigation";

export default async function DashboardPage({ searchParams }) {
    const { year } = await searchParams;
    const profile = await getCurrentProfile();

    if (!profile) redirect("/login");
    if (!profile.is_active) redirect("/login?error=inactive");

    const role = profile.role;

    let adminStats = null;
    let commercialStats = null;

    if (role === "admin") {
        adminStats = await getAdminStats({ year });
    } else if (role === "CommercialSpecialist") {
        commercialStats = await getCommercialStats({ year });
    }

    return (
        <div className="relative py-6 px-6 bg-white dark:bg-night-900 shadow-sm overflow-auto h-[calc(100vh-4rem)]">
            <ProfileCard
                profile={profile}
                adminStats={adminStats}
                commercialStats={commercialStats}
            />
        </div>
    );
}
