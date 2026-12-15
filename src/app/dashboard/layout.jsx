// app/dashboard/layout.jsx
import { cache, Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/_lib/services/_shared";
import { getProfile, getAdminBadges } from "@/_lib/services/profile-service";
import SideNavigation from "@/app/components/SideNavigation";
import WelcomeToast from "@/app/components/WelcomeToast";
import ContractAlert from "@/app/components/ContractAlert";
import HeaderDashboard from "../components/HeaderDashboard";
import { getUserBadges } from "@/_lib/services/profile-service";

/* ─────────────────────────────────────────────
   داده‌ی مشترک: در هر request فقط یک بار به Supabase می‌رود
   (چند کامپوننت صدایش بزنند، cache همان promise را برمی‌گرداند)
   اگر می‌خواهی صفحه‌ها هم از همین cache استفاده کنند،
   این تابع را به _lib/services منتقل کن و از آنجا import کن.
───────────────────────────────────────────── */
const getCurrentProfile = cache(async () => {
    const supabase = await getSupabase();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    console.log("[layout] user:", user?.id, "| error:", error?.message);

    if (!user) return null;
    return getProfile(user.id);
});

// لایه‌ی دفاعی. گیت اصلی همان middleware است (آنجا کوکی هم پاک می‌شود).
async function requireProfile() {
    const profile = await getCurrentProfile();

    if (!profile) redirect("/login");
    if (!profile.is_active) redirect("/login?error=inactive");

    return profile;
}

function getRemainingDays(contractEndDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const end = new Date(contractEndDate);
    end.setHours(0, 0, 0, 0);

    const days = Math.ceil((end - today) / 86_400_000);

    return days > 30 ? null : days;
}

export default function DashboardLayout({ children }) {
    return (
        <div className="flex min-h-screen">
            <Suspense fallback={null}>
                <Welcome />
            </Suspense>

            <Suspense fallback={<SideNavSkeleton />}>
                <Sidebar />
            </Suspense>

            <div className="flex flex-col flex-1 min-w-0">
                <HeaderDashboard />

                <Suspense fallback={null}>
                    <Contract />
                </Suspense>

                <main className="flex-1 pb-20 md:pb-0">{children}</main>
            </div>
        </div>
    );
}

/* ───────── تکه‌های stream شونده ───────── */

async function Welcome() {
    const cookieStore = await cookies();

    return (
        <WelcomeToast show={cookieStore.get("welcome_toast")?.value === "1"} />
    );
}

async function Sidebar() {
    const profile = await requireProfile();
    const { id, role } = profile;

    if (role === "admin") {
        return (
            <Suspense
                fallback={
                    <SideNavigation
                        role={role}
                        badges={{}}
                    />
                }
            >
                <AdminSidebar role={role} />
            </Suspense>
        );
    }

    if (role === "user") {
        return (
            <Suspense
                fallback={
                    <SideNavigation
                        role={role}
                        badges={{}}
                    />
                }
            >
                <UserSidebar
                    userId={id}
                    role={role}
                />
            </Suspense>
        );
    }

    return (
        <SideNavigation
            role={role}
            badges={{}}
        />
    );
}

async function AdminSidebar({ role }) {
    const badges = await getAdminBadges();
    return (
        <SideNavigation
            role={role}
            badges={badges}
        />
    );
}

async function UserSidebar({ userId, role }) {
    const badges = await getUserBadges(userId);
    return (
        <SideNavigation
            role={role}
            badges={badges}
        />
    );
}


async function Contract() {
    const profile = await getCurrentProfile();

    if (profile?.role !== "user" || !profile.contract_end_date) return null;

    const remainingDays = getRemainingDays(profile.contract_end_date);

    return remainingDays === null ? null : (
        <ContractAlert remainingDays={remainingDays} />
    );
}

// عرض w-64 را با عرض واقعی سایدبار خودت یکی کن تا جهش لِی‌اوت نداشته باشی
function SideNavSkeleton() {
    return (
        <aside
            aria-hidden="true"
            className="hidden md:block w-64 shrink-0 sticky top-0 h-screen bg-cream-50 dark:bg-night-800 shadow-sm border-l border-cream-200 dark:border-night-700"
        />
    );
}
