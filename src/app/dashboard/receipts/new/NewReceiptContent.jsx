// app/dashboard/receipts/new/NewReceiptContent.jsx
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { getReceiptContractOptions } from "@/_lib/services/receipt-service";
import { RECEIPT_MANAGER_ROLES, fullName } from "@/_lib/receipt";
import ReceiptForm from "./ReceiptForm";

const toNumber = (v) => (v === null || v === undefined ? null : Number(v));

export default async function NewReceiptContent({ searchParams }) {
    const params = await searchParams;

    // پروفایل (cache شده) و قراردادها هم‌زمان گرفته می‌شوند
    const [profile, rows] = await Promise.all([
        getCurrentProfile(),
        getReceiptContractOptions().catch((error) => {
            console.error("NewReceiptContent:", error);
            return null;
        }),
    ]);

    if (!profile) redirect("/login");
    if (!RECEIPT_MANAGER_ROLES.includes(profile.role)) {
        redirect("/dashboard/receipts");
    }

    if (rows === null) {
        return (
            <div
                role="alert"
                className="w-full rounded-xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-300"
            >
                خطا در دریافت قراردادها. لطفا صفحه را رفرش کنید.
            </div>
        );
    }

    // فقط فیلدهای لازم به کلاینت فرستاده می‌شود
    const contracts = rows.map((c) => ({
        id: c.id,
        number: c.contract_number ?? null,
        status: c.status,
        customer: fullName(c.profiles) || "کاربر نامشخص",
        phone: c.profiles?.phone ?? "",
        nationalId: c.profiles?.national_id ?? "",
        avatarUrl: c.profiles?.avatar_url ?? null,
        total: toNumber(c.total_amount) ?? 0,
        approved: toNumber(c.approved) ?? 0,
        paid: toNumber(c.paid) ?? 0,
        balance: toNumber(c.balance),
    }));

    // لینک از صفحه‌ی قراردادها: /dashboard/receipts/new?contract=<id>
    const initialContractId =
        typeof params?.contract === "string" &&
        contracts.some((c) => c.id === params.contract)
            ? params.contract
            : "";

    return (
        <ReceiptForm
            contracts={contracts}
            initialContractId={initialContractId}
        />
    );
}
