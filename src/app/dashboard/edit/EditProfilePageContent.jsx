// app/dashboard/edit/EditProfilePageContent.jsx
import { redirect } from "next/navigation";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import EditProfileForm from "./EditProfileForm";

export default async function EditProfilePageContent() {
    const supabase = await getSupabase();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/login");

    const profile = await getCurrentProfile();

    if (!profile) {
        return (
            <div className="p-6 text-red-500 text-center">
                پروفایلی یافت نشد.
            </div>
        );
    }

    return <EditProfileForm initialData={profile} />;
}
