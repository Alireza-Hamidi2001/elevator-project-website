// app/dashboard/proforma/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase, throwIfError } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const ALLOWED = ["pending", "approved", "rejected", "cancelled"];

/**
 * تغییر وضعیت پیش‌فاکتور
 * قواعد:
 *  - admin: همیشه، همه‌ی وضعیت‌ها
 *  - CommercialSpecialist: فقط از pending → approved/rejected/cancelled
 *  - user (صاحب): فقط از pending → approved یا rejected
 */
export async function updateProformaStatus(proformaId, newStatus) {
    if (!proformaId || typeof proformaId !== "string") {
        return { ok: false, error: "شناسه پیش‌فاکتور نامعتبر است." };
    }
    if (!ALLOWED.includes(newStatus)) {
        return { ok: false, error: "وضعیت نامعتبر است." };
    }

    const profile = await getCurrentProfile();
    if (!profile) return { ok: false, error: "احراز هویت نشده." };

    const supabase = await getSupabase();
    const { data: proforma, error: fetchErr } = await supabase
        .from("proformas")
        .select("id, status, user_id, contract_id")
        .eq("id", proformaId)
        .single();

    if (fetchErr || !proforma) {
        return { ok: false, error: "پیش‌فاکتور یافت نشد." };
    }

    const role = profile.role;
    const isOwner = proforma.user_id === profile.id;

    if (role === "admin") {
        // admin آزاد
    } else if (role === "CommercialSpecialist") {
        if (proforma.status !== "pending") {
            return {
                ok: false,
                error: "فقط پیش‌فاکتورهای در انتظار قابل تغییر هستند.",
            };
        }
        if (!["approved", "rejected", "cancelled"].includes(newStatus)) {
            return { ok: false, error: "وضعیت مقصد مجاز نیست." };
        }
    } else if (isOwner) {
        if (proforma.status !== "pending") {
            return {
                ok: false,
                error: "این پیش‌فاکتور قبلاً بررسی شده و قابل تغییر نیست.",
            };
        }
        if (!["approved", "rejected"].includes(newStatus)) {
            return { ok: false, error: "وضعیت مقصد مجاز نیست." };
        }
    } else {
        return { ok: false, error: "شما اجازه‌ی این عملیات را ندارید." };
    }

    const patch = { status: newStatus };
    if (newStatus === "approved") {
        patch.approved_by = profile.id;
        patch.approved_at = new Date().toISOString();
    } else if (newStatus === "rejected") {
        patch.rejected_by = profile.id;
        patch.rejected_at = new Date().toISOString();
    } else if (newStatus === "cancelled") {
        patch.cancelled_by = profile.id;
        patch.cancelled_at = new Date().toISOString();
    } else if (newStatus === "pending") {
        patch.approved_by = null;
        patch.approved_at = null;
        patch.rejected_by = null;
        patch.rejected_at = null;
        patch.cancelled_by = null;
        patch.cancelled_at = null;
    }

    const { error } = await supabase
        .from("proformas")
        .update(patch)
        .eq("id", proformaId);

    throwIfError(error, "updateProformaStatus");

    revalidatePath("/dashboard/proforma");
    revalidatePath("/dashboard/my-proformas");
    revalidatePath("/dashboard/contracts");
    revalidatePath("/dashboard/users");
    revalidatePath(`/dashboard/users/${proforma.user_id}`);
    revalidatePath("/dashboard");

    return { ok: true };
}
