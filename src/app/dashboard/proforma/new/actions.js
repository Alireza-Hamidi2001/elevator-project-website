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

        if (
            ![
                "admin",
                "CommercialSpecialist",
                "MaintenanceSpecialist",
            ].includes(profile.role)
        ) {
            return fail("شما اجازه‌ی ثبت پیش‌فاکتور را ندارید.");
        }

        const canPrice = ["admin", "CommercialSpecialist"].includes(
            profile.role,
        );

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
        const vat = canPrice && formData.get("vat") === "on";

        const roundingRaw = Number(formData.get("rounding_adjustment") || 0);
        const roundingAmount =
            canPrice && Number.isFinite(roundingRaw) && roundingRaw > 0
                ? Math.round(roundingRaw)
                : 0;

        if (itemsCount <= 0) {
            errors.items = "حداقل یک آیتم لازم است";
        } else {
            for (let i = 0; i < itemsCount; i++) {
                const type = getText(formData, `item_type_${i}`);
                const quantity = Number(
                    formData.get(`item_quantity_${i}`) || 0,
                );

                if (!type || !ITEM_TYPES.includes(type)) {
                    errors[`item_${i}_type`] = "این فیلد الزامی است";
                }
                if (!quantity || quantity <= 0) {
                    errors[`item_${i}_quantity`] = "این فیلد الزامی است";
                }

                if (canPrice) {
                    const unitPrice = Number(
                        formData.get(`item_unit_price_${i}`) || 0,
                    );
                    const discount = Number(
                        formData.get(`item_discount_${i}`) || 0,
                    );

                    if (!unitPrice || unitPrice <= 0) {
                        errors[`item_${i}_unit_price`] = "این فیلد الزامی است";
                    }
                    if (discount > unitPrice) {
                        errors[`item_${i}_discount`] =
                            "تخفیف بیشتر از قیمت واحد است";
                    }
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
            .select(
                "id, user_id, status, end_date, profiles:user_id(is_active)",
            )
            .eq("id", contractId)
            .single();
        if (cErr || !contract) return fail("قرارداد یافت نشد.");

        if (contract.status !== "active") {
            return fail("فقط قراردادهای فعال قابل استفاده هستند.");
        }

        if (contract.end_date) {
            const end = new Date(contract.end_date);
            end.setHours(0, 0, 0, 0);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (end < today) {
                return fail("قرارداد منقضی شده و قابل استفاده نیست.");
            }
        }

        if (contract.profiles?.is_active === false) {
            return fail("کاربر غیرفعال است و امکان ثبت پیش‌فاکتور نیست.");
        }

        // خواندن آیتم‌ها
        const items = [];
        let itemsSum = 0;

        for (let i = 0; i < itemsCount; i++) {
            const type = getText(formData, `item_type_${i}`);
            const itemTitle = getText(formData, `item_title_${i}`);
            const quantity = Number(formData.get(`item_quantity_${i}`) || 1);
            const unit = getText(formData, `item_unit_${i}`);

            const finalTitle = itemTitle || ITEM_TYPE_LABEL[type] || "آیتم";

            let unitPrice = 0;
            let discount = 0;
            let finalPrice = 0;

            if (canPrice) {
                unitPrice = Number(formData.get(`item_unit_price_${i}`) || 0);
                discount = Number(formData.get(`item_discount_${i}`) || 0);
                finalPrice = Math.max(0, (unitPrice - discount) * quantity);
                itemsSum += finalPrice;
            }

            items.push({
                item_type: type,
                title: finalTitle,
                quantity,
                unit,
                unit_price: unitPrice,
                discount,
                final_price: finalPrice,
            });
        }

        // محاسبه‌ی نهایی: (itemsSum - rounding) سپس VAT
        const afterRounding = Math.max(0, itemsSum - roundingAmount);
        const vatAmount = vat ? Math.round(afterRounding * 0.1) : 0;
        const totalAmount = afterRounding + vatAmount;

        // ایجاد پیش‌فاکتور
        const { data: proforma, error: pErr } = await supabase
            .from("proformas")
            .insert({
                contract_id: contractId,
                user_id: contract.user_id,
                title,
                amount: totalAmount,
                vat: canPrice ? vat : false,
                rounding_adjustment: roundingAmount,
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

        await supabase
            .from("proformas")
            .update({ amount: totalAmount })
            .eq("id", proforma.id);

        revalidatePath("/dashboard/proforma");

        return {
            ok: true,
            message: canPrice
                ? "پیش‌فاکتور با موفقیت ثبت شد."
                : "پیش‌فاکتور ثبت شد. جهت قیمت‌گذاری به امور مالی ارسال شد.",
            id: proforma.id,
            ts: Date.now(),
        };
    } catch (err) {
        console.error("createProformaAction:", err);
        return fail(err.message || "خطا در ثبت پیش‌فاکتور.");
    }
}
