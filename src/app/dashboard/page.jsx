// app/dashboard/page.jsx
import "./dashboard.css";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import MemberDashboard from "./_member/MemberDashboard";
import StaffDashboard from "./_staff/StaffDashboard";

const STAFF_ROLES = new Set(["admin", "CommercialSpecialist"]);

export default async function DashboardPage({ searchParams }) {
    const profile = await getCurrentProfile(); 

    if (!profile) redirect("/login");
    if (!profile.is_active) redirect("/login?error=inactive");

    if (STAFF_ROLES.has(profile.role)) {
        const { year } = await searchParams;
        return (
            <StaffDashboard
                profile={profile}
                yearParam={year}
            />
        );
    }

    // user و MaintenanceSpecialist
    return <MemberDashboard profile={profile} />;
}
