// app/dashboard/proforma/new/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/_lib/services/_shared";
import { getCurrentProfile } from "@/_lib/services/profile-service";

const getText = (formData, key) => formData.get(key)?.toString().trim() || null;

const fail = (message) => ({ ok: false, message, ts: Date.now() });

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

        const contractId = getText(formData, "contract_id");
        if (!contractId) return fail("قرارداد انتخاب نشده.");

        const supabase = await getSupabase();

        // اعتبارسنجی قرارداد
        const { data: contract, error: cErr } = await supabase
            .from("contracts")
            .select("id, user_id")
            .eq("id", contractId)
            .single();
        if (cErr || !contract) return fail("قرارداد یافت نشد.");

        // خواندن آیتم‌ها
        const itemsCount = Number(formData.get("items_count") || 0);
        if (itemsCount <= 0) return fail("حداقل یک آیتم لازم است.");

        const items = [];
        for (let i = 0; i < itemsCount; i++) {
            const type = getText(formData, `item_type_${i}`);
            const title = getText(formData, `item_title_${i}`);
            const amount = Number(formData.get(`item_amount_${i}`) || 0);

            // نوع الزامی
            if (!type || !ITEM_TYPES.includes(type)) {
                return fail(`سطر ${i + 1}: نوع را انتخاب کنید.`);
            }

            // مبلغ الزامی
            if (!amount || amount <= 0) {
                return fail(
                    `سطر ${i + 1}: مبلغ را وارد کنید (بزرگ‌تر از صفر).`,
                );
            }

            // عنوان اختیاری — اگه خالی باشه، از نوع پر می‌شه
            const finalTitle = title || ITEM_TYPE_LABEL[type] || "آیتم";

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
                title: getText(formData, "title") || "پیش‌فاکتور",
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
            // rollback: پیش‌فاکتور رو پاک کن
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
