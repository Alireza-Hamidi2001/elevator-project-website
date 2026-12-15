// app/dashboard/contracts/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase, throwIfError } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const ALLOWED_STATUSES = ["draft", "active", "cancelled"];

/**
 * تغییر وضعیت قرارداد
 * قواعد:
 *  - admin: هر وضعیتی → هر وضعیتی
 *  - CommercialSpecialist: فقط از draft → active یا cancelled
 *  - user: اصلاً اجازه ندارد (از UI هم دکمه‌ای نمی‌بیند)
 */
export async function updateContractStatus(contractId, newStatus) {
    if (!contractId || typeof contractId !== "string") {
        return { ok: false, error: "شناسه قرارداد نامعتبر است." };
    }
    if (!ALLOWED_STATUSES.includes(newStatus)) {
        return { ok: false, error: "وضعیت نامعتبر است." };
    }

    const profile = await getCurrentProfile();
    if (!profile) return { ok: false, error: "احراز هویت نشده." };

    const supabase = await getSupabase();
    const { data: contract, error: fetchErr } = await supabase
        .from("contracts")
        .select("id, status, user_id")
        .eq("id", contractId)
        .single();

    if (fetchErr || !contract) {
        return { ok: false, error: "قرارداد یافت نشد." };
    }

    const role = profile.role;

    // فقط admin و CommercialSpecialist
    if (role === "admin") {
        // admin همه‌کاره
    } else if (role === "CommercialSpecialist") {
        if (contract.status !== "draft") {
            return {
                ok: false,
                error: "فقط قراردادهای پیش‌نویس قابل تغییر هستند.",
            };
        }
        if (!["active", "cancelled"].includes(newStatus)) {
            return { ok: false, error: "وضعیت مقصد مجاز نیست." };
        }
    } else {
        // کاربر عادی — هیچ دسترسی
        return { ok: false, error: "شما اجازه‌ی این عملیات را ندارید." };
    }

    const { error } = await supabase
        .from("contracts")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", contractId);

    throwIfError(error, "updateContractStatus");

    revalidatePath("/dashboard/contracts");
    revalidatePath("/dashboard/my-contracts");
    revalidatePath("/dashboard/users");
    revalidatePath(`/dashboard/users/${contract.user_id}`);
    revalidatePath("/dashboard");

    return { ok: true };
}

export async function deleteContract(contractId) {
    if (!contractId || typeof contractId !== "string") {
        return { ok: false, error: "شناسه قرارداد نامعتبر است." };
    }

    const profile = await getCurrentProfile();
    if (!profile) return { ok: false, error: "احراز هویت نشده." };

    if (profile.role !== "admin") {
        return { ok: false, error: "فقط مدیر می‌تواند قرارداد را حذف کند." };
    }

    const supabase = await getSupabase();

    // بررسی وجود قرارداد
    const { data: contract, error: fetchErr } = await supabase
        .from("contracts")
        .select("id, user_id, contract_number")
        .eq("id", contractId)
        .single();

    if (fetchErr || !contract) {
        return { ok: false, error: "قرارداد یافت نشد." };
    }

    const { error } = await supabase
        .from("contracts")
        .delete()
        .eq("id", contractId);

    throwIfError(error, "deleteContract");

    revalidatePath("/dashboard/contracts");
    revalidatePath("/dashboard/my-contracts");
    revalidatePath("/dashboard/users");
    revalidatePath(`/dashboard/users/${contract.user_id}`);
    revalidatePath("/dashboard");

    return { ok: true };
}