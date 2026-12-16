// app/dashboard/proforma/new/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const getText = (formData, key) => formData.get(key)?.toString().trim() || null;

const fail = (message, errors = null) => ({
    ok: false,
    message,
    ts: Date.now(),
    errors,
});

const ITEM_TYPES = ["service", "part", "periodic_service"];

const ITEM_TYPE_LABEL = {
    service: "خدمات",
    part: "قطعه",
    periodic_service: "سرویس دوره‌ای",
};

export async function createProformaAction(prevState, formData) {
    try {
        const profile = await getCurrentProfile();
        if (!profile) return fail("احراز هویت نشده.");

        if (!["admin", "CommercialSpecialist"].includes(profile.role)) {
            return fail("شما اجازه‌ی ثبت پیش‌فاکتور را ندارید.");
        }

        // ============================================
        // اعتبارسنجی سمت سرور
        // ============================================
        const errors = {};

        const contractId = getText(formData, "contract_id");
        if (!contractId) {
            errors.contract_id = "این فیلد الزامی است";
        }

        const title = getText(formData, "title");
        if (!title) {
            errors.title = "این فیلد الزامی است";
        }

        const itemsCount = Number(formData.get("items_count") || 0);
        if (itemsCount <= 0) {
            errors.items = "حداقل یک آیتم لازم است";
        } else {
            for (let i = 0; i < itemsCount; i++) {
                const type = getText(formData, `item_type_${i}`);
                const amount = Number(formData.get(`item_amount_${i}`) || 0);

                if (!type || !ITEM_TYPES.includes(type)) {
                    errors[`item_${i}_type`] = "این فیلد الزامی است";
                }
                if (!amount || amount <= 0) {
                    errors[`item_${i}_amount`] = "این فیلد الزامی است";
                }
            }
        }

        if (Object.keys(errors).length > 0) {
            return fail(
                `${Object.keys(errors).length.toLocaleString(
                    "fa-IR",
                )} فیلد الزامی تکمیل نشده است.`,
                errors,
            );
        }

        const supabase = await getSupabase();

        // اعتبارسنجی قرارداد
        const { data: contract, error: cErr } = await supabase
            .from("contracts")
            .select("id, user_id")
            .eq("id", contractId)
            .single();
        if (cErr || !contract) return fail("قرارداد یافت نشد.");

        // خواندن آیتم‌ها
        const items = [];
        for (let i = 0; i < itemsCount; i++) {
            const type = getText(formData, `item_type_${i}`);
            const itemTitle = getText(formData, `item_title_${i}`);
            const amount = Number(formData.get(`item_amount_${i}`) || 0);

            // عنوان اختیاری — اگه خالی باشه، از نوع پر می‌شه
            const finalTitle = itemTitle || ITEM_TYPE_LABEL[type] || "آیتم";

            items.push({
                item_type: type,
                title: finalTitle,
                amount,
            });
        }

        const totalAmount = items.reduce((s, it) => s + it.amount, 0);

        // ایجاد پیش‌فاکتور
        const { data: proforma, error: pErr } = await supabase
            .from("proformas")
            .insert({
                contract_id: contractId,
                user_id: contract.user_id,
                title,
                amount: totalAmount,
                status: "pending",
                created_by: profile.id,
            })
            .select("id")
            .single();

        if (pErr) {
            console.error("createProforma:", pErr);
            return fail(pErr.message || "خطا در ثبت پیش‌فاکتور.");
        }

        // درج آیتم‌ها
        const { error: iErr } = await supabase.from("proforma_items").insert(
            items.map((it) => ({
                ...it,
                proforma_id: proforma.id,
            })),
        );

        if (iErr) {
            console.error("insert proforma_items:", iErr);
            await supabase.from("proformas").delete().eq("id", proforma.id);
            return fail("خطا در ذخیره‌ی آیتم‌ها.");
        }

        revalidatePath("/dashboard/proforma");
        revalidatePath("/dashboard/my-proformas");
        revalidatePath("/dashboard/contracts");
        revalidatePath(`/dashboard/users/${contract.user_id}`);

        return {
            ok: true,
            message: "پیش‌فاکتور با موفقیت ثبت شد.",
            id: proforma.id,
            ts: Date.now(),
        };
    } catch (err) {
        console.error("createProformaAction:", err);
        return fail(err.message || "خطا در ثبت پیش‌فاکتور.");
    }
}
