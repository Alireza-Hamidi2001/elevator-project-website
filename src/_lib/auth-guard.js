// _lib/auth-guard.js
import "server-only";
import { redirect } from "next/navigation";
import { ROLE } from "@/_lib/access";
import { getCurrentProfile } from "@/_lib/services/profile-service";

export const STAFF = [ROLE.ADMIN, ROLE.COMMERCIAL];
export const STAFF_ALL = [ROLE.ADMIN, ROLE.COMMERCIAL, ROLE.MAINTENANCE];
export const ADMIN_ONLY = [ROLE.ADMIN];
export const USER_ONLY = [ROLE.USER];

export async function requireRole(roles) {
    const profile = await getCurrentProfile(); // cache شده؛ هزینه‌ی اضافه ندارد
    if (!profile) redirect("/login");
    if (!profile.is_active) redirect("/login?error=inactive");
    if (!roles.includes(profile.role)) redirect("/dashboard");
    return profile;
}

export async function assertRole(roles) {
    const profile = await getCurrentProfile();
    if (!profile?.is_active || !roles.includes(profile.role)) {
        throw new Error("FORBIDDEN");
    }
    return profile;
}
