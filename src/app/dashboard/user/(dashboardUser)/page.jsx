import { getCurrentProfile } from "@/_lib/services/profile-service";
import ProfileCard from "@/app/components/ProfileCard";

async function page() {
    const profile = await getCurrentProfile();

    return (
        <div className="py-6 px-4 sm:px-6 bg-white dark:bg-night-900 shadow-sm min-h-[calc(100vh-4rem)]">
            <ProfileCard profile={profile} />
        </div>
    );
}

export default page;
