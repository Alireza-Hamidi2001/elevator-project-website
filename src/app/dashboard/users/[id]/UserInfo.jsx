// app/dashboard/users/[id]/UserInfo.jsx
import { getUserFullDetails } from "@/_lib/services/profile-service";
import { almarai } from "@/app/_fonts/fonts";
import Image from "next/image";
import {
    FaUser,
    FaPhone,
    FaIdCard,
    FaEnvelope,
    FaBriefcase,
    FaMapMarkerAlt,
    FaCalendarAlt,
} from "react-icons/fa";

const ROLE_LABEL = {
    admin: "مدیر",
    user: "کاربر عادی",
    CommercialSpecialist: "کارشناس امور مالی و قراردادها",
    MaintenanceSpecialist: "کارشناس تعمیرات و تکنسین",
};

function formatDate(value) {
    if (!value) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(value));
}

function InfoRow({ icon, label, children }) {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-cream-300 bg-cream-50 px-3 py-2.5 dark:border-night-700 dark:bg-night-800">
            <span className="mt-0.5 text-night-700/40 dark:text-cream-50/40">
                {icon}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                    {label}
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-night-900 dark:text-cream-50">
                    {children || "—"}
                </p>
            </div>
        </div>
    );
}

export default async function UserInfo({ userId }) {
    let user;
    try {
        user = await getUserFullDetails(userId);
    } catch {
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                کاربر یافت نشد.
            </div>
        );
    }
    if (!user) {
        return (
            <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                کاربر یافت نشد.
            </div>
        );
    }

    const fullName =
        `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "کاربر";
    const initial = user.first_name?.charAt(0) || "?";

    return (
        <section className="rounded-2xl border border-cream-300 bg-white p-4 shadow-sm sm:p-5 dark:border-night-700 dark:bg-night-800">
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                    {user.avatar_url ? (
                        <Image
                            src={user.avatar_url}
                            alt={fullName}
                            className="h-full w-full object-cover"
                            fill
                        />
                    ) : (
                        <span className="text-2xl">{initial}</span>
                    )}
                </div>
                <div className="min-w-0">
                    <h2
                        className={`${almarai.className} text-lg font-bold text-night-900 dark:text-cream-50`}
                    >
                        {fullName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-night-700/60 dark:text-cream-50/60">
                        <span className="rounded-full border border-blue-600/30 bg-blue-500/10 px-2 py-0.5 text-blue-700 dark:text-blue-300">
                            {ROLE_LABEL[user.role] || user.role}
                        </span>
                        <span
                            className={`rounded-full px-2 py-0.5 ${
                                user.is_active
                                    ? "border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                    : "border border-rose-600/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            }`}
                        >
                            {user.is_active ? "فعال" : "غیرفعال"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <InfoRow
                    icon={<FaPhone />}
                    label="تلفن"
                >
                    <span dir="ltr">{user.phone}</span>
                </InfoRow>
                <InfoRow
                    icon={<FaIdCard />}
                    label="کد ملی"
                >
                    <span dir="ltr">{user.national_id}</span>
                </InfoRow>
                <InfoRow
                    icon={<FaEnvelope />}
                    label="ایمیل"
                >
                    {user.email}
                </InfoRow>
                <InfoRow
                    icon={<FaBriefcase />}
                    label="عنوان شغلی"
                >
                    {user.job_title}
                </InfoRow>
                <InfoRow
                    icon={<FaUser />}
                    label="جنسیت"
                >
                    {user.gender === "male"
                        ? "مرد"
                        : user.gender === "female"
                        ? "زن"
                        : null}
                </InfoRow>
                <InfoRow
                    icon={<FaMapMarkerAlt />}
                    label="آدرس"
                >
                    {user.address}
                </InfoRow>
                <InfoRow
                    icon={<FaCalendarAlt />}
                    label="شروع قرارداد"
                >
                    {formatDate(user.contract_start_date)}
                </InfoRow>
                <InfoRow
                    icon={<FaCalendarAlt />}
                    label="پایان قرارداد"
                >
                    {formatDate(user.contract_end_date)}
                </InfoRow>
            </div>
        </section>
    );
}
