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
} from "react-icons/fa";

const ROLE_LABEL = {
    admin: "مدیر",
    user: "کاربر عادی",
    CommercialSpecialist: "کارشناس امور مالی و قراردادها",
    MaintenanceSpecialist: "کارشناس تعمیرات و تکنسین",
};

function toFaDigits(s) {
    if (!s) return "—";
    return String(s).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function ErrorBox({ children }) {
    return (
        <div
            role="alert"
            className="rounded-md border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300"
        >
            {children}
        </div>
    );
}

function InfoRow({ icon, label, ltr = false, children }) {
    return (
        <div className="flex min-w-0 items-center gap-3 rounded-sm border border-cream-300 bg-cream-50/70 px-3 py-2.5 dark:border-night-700 dark:bg-night-900/40">
            <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs text-night-700/50 shadow-sm dark:bg-night-800 dark:text-cream-50/50"
            >
                {icon}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] text-night-700/60 dark:text-cream-50/50">
                    {label}
                </p>
                <p
                    dir={ltr ? "ltr" : undefined}
                    className={`truncate text-sm font-medium text-night-900 dark:text-cream-50 ${
                        ltr ? "text-right" : ""
                    }`}
                >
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
        return <ErrorBox>کاربر یافت نشد.</ErrorBox>;
    }
    if (!user) return <ErrorBox>کاربر یافت نشد.</ErrorBox>;

    const fullName =
        `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "کاربر";
    const initial = user.first_name?.charAt(0) || "?";
    const gender =
        user.gender === "male" ? "مرد" : user.gender === "female" ? "زن" : null;

    return (
        <section className="overflow-hidden rounded-md border border-cream-300 bg-white shadow-sm dark:border-night-700 dark:bg-night-800">
            {/* بنر */}
            <div
                aria-hidden="true"
                className="h-16 bg-gradient-to-l from-blue-600/15 via-sky-500/10 to-amber-500/15 sm:h-20 dark:from-blue-500/20 dark:via-sky-500/10 dark:to-amber-500/10"
            />

            <div className="px-4 pb-4 sm:px-6 sm:pb-6">
                <div className="-mt-8 flex flex-wrap items-end gap-4 sm:-mt-10">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-100 font-bold text-sky-700 shadow-md sm:h-20 sm:w-20 dark:border-night-800 dark:bg-sky-500/20 dark:text-sky-300">
                        {user.avatar_url ? (
                            <Image
                                src={user.avatar_url}
                                alt={fullName}
                                className="object-cover"
                                sizes="80px"
                                fill
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className="text-2xl"
                            >
                                {initial}
                            </span>
                        )}
                    </div>

                    <div className="min-w-0 pb-1">
                        <h2
                            className={`${almarai.className} truncate text-lg font-bold text-night-900 dark:text-cream-50 sm:text-xl`}
                        >
                            {fullName}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full border border-blue-600/30 bg-blue-500/10 px-2.5 py-0.5 text-blue-700 dark:text-blue-300">
                                {ROLE_LABEL[user.role] || user.role}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${
                                    user.is_active
                                        ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                        : "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                }`}
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-current"
                                />
                                {user.is_active ? "فعال" : "غیرفعال"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    <InfoRow
                        icon={<FaPhone />}
                        label="تلفن همراه"
                        ltr
                    >
                        {toFaDigits(user.phone)}
                    </InfoRow>
                    <InfoRow
                        icon={<FaIdCard />}
                        label="کد ملی"
                        ltr
                    >
                        {toFaDigits(user.national_id)}
                    </InfoRow>
                    <InfoRow
                        icon={<FaEnvelope />}
                        label="ایمیل"
                        ltr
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
                        {gender}
                    </InfoRow>
                </div>
            </div>
        </section>
    );
}
