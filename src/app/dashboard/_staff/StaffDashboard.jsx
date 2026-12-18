// app/dashboard/_staff/StaffDashboard.jsx
// داشبورد «ادمین» و «کارشناس امور مالی و قراردادها» — فعلاً یکی است.
// ساختار: هدر و ۴ کاشی (مشترک با داشبورد کاربر) → بقیه‌ی گرید مخصوص همین نقش.
import {
    FaFileContract,
    FaFileInvoiceDollar,
    FaHandHoldingUsd,
    FaUsers,
} from "react-icons/fa";
import { currentJalaliYear } from "@/_lib/jalali";
import {
    DashboardFrame,
    DashboardHero,
    ROUTES,
    Slot,
    StatTileSkeleton,
} from "../_ui/primitives";
import {
    AttentionCard,
    AttentionSkeleton,
    ContractsStatusCard,
    ContractsStatusSkeleton,
    FinanceCard,
    Kpi,
    MethodsCard,
    ProformasCard,
    ProformasSkeleton,
    TopDebtorsCard,
    TopDebtorsSkeleton,
    UsersCard,
    UsersSkeleton,
} from "./StaffSections";

const QUICK_ACTIONS = [
    { href: ROUTES.contracts, label: "قراردادها", icon: FaFileContract },
    {
        href: ROUTES.proformas,
        label: "پیش‌فاکتورها",
        icon: FaFileInvoiceDollar,
    },
    { href: ROUTES.receipts, label: "وصولی‌ها", icon: FaHandHoldingUsd },
    { href: ROUTES.users, label: "کاربران", icon: FaUsers },
];

const KPIS = ["customers", "contracts", "proformas", "receivables"];

export default function StaffDashboard({ profile, yearParam }) {
    // سال‌های قابل انتخاب: سال جاری شمسی و ۳ سال قبل
    const current = currentJalaliYear();
    const years = [current, current - 1, current - 2, current - 3];
    const requested = Number(yearParam);
    const year = years.includes(requested) ? requested : current;

    // وقتی وظایف تکنسین تعریف شد، فقط برای ادمین یک بخش اضافه می‌شود (پایین همین فایل)
    // eslint-disable-next-line no-unused-vars
    const isAdmin = profile.role === "admin";

    return (
        <DashboardFrame>
            {/* ۱) هدر: فوری رندر می‌شود (فقط به profile نیاز دارد) */}
            <div className="col-span-12">
                <DashboardHero
                    profile={profile}
                    actions={QUICK_ACTIONS}
                />
            </div>

            {/* ۲) چهار کاشی آمار */}
            {KPIS.map((kind) => (
                <Slot
                    key={kind}
                    span="col-span-6 lg:col-span-3"
                    fallback={<StatTileSkeleton />}
                >
                    <Kpi kind={kind} />
                </Slot>
            ))}

            {/* ۳) قراردادها: دونات وضعیت + فهرست هشدار پایان قرارداد */}
            <Slot
                span="col-span-12 lg:col-span-4"
                fallback={<ContractsStatusSkeleton />}
            >
                <ContractsStatusCard />
            </Slot>
            <Slot
                span="col-span-12 lg:col-span-8"
                fallback={<AttentionSkeleton />}
            >
                <AttentionCard />
            </Slot>

            {/* ۴) مالی: نمودار ماهانه (با انتخاب سال) + پیش‌فاکتورها */}
            <div className="col-span-12 min-w-0 lg:col-span-8">
                <FinanceCard
                    year={year}
                    years={years}
                />
            </div>
            <Slot
                span="col-span-12 lg:col-span-4"
                fallback={<ProformasSkeleton />}
            >
                <ProformasCard />
            </Slot>

            {/* ۵) کاربران، روش‌های پرداخت، بیشترین مانده‌ها */}
            <Slot
                span="col-span-12 md:col-span-6 lg:col-span-4"
                fallback={<UsersSkeleton />}
            >
                <UsersCard />
            </Slot>
            <div className="col-span-12 min-w-0 md:col-span-6 lg:col-span-4">
                <MethodsCard year={year} />
            </div>
            <Slot
                span="col-span-12 lg:col-span-4"
                fallback={<TopDebtorsSkeleton />}
            >
                <TopDebtorsCard />
            </Slot>

            {/* ۶) جای بخش تکنسین‌ها (فقط ادمین) — بعد از تعریف وظایف تکنسین:
            {isAdmin && (
                <Slot span="col-span-12" fallback={<ListSkeleton rows={3} cols={2} />}>
                    <TechniciansCard />
                </Slot>
            )} */}
        </DashboardFrame>
    );
}
