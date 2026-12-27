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

const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;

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

        const isFree = formData.get("is_free") === "true";

        // ============================================
        // اعتبارسنجی سمت سرور (لایه‌ی اول)
        // ============================================
        const errors = {};

        const contractId = getText(formData, "contract_id");
        const freeCustomerName = getText(formData, "free_customer_name");
        const freeCustomerPhone = getText(formData, "free_customer_phone");
        const freeCustomerAddress = getText(formData, "free_customer_address");

        if (isFree) {
            if (!freeCustomerName) {
                errors.free_customer_name = "این فیلد الزامی است";
            }
            if (!freeCustomerPhone) {
                errors.free_customer_phone = "این فیلد الزامی است";
            } else if (!PHONE_RE.test(freeCustomerPhone)) {
                errors.free_customer_phone = "شماره تماس معتبر نیست";
            }
        } else {
            if (!contractId) {
                errors.contract_id = "این فیلد الزامی است";
            }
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

        // ============================================
        // ساخت آرایه‌ی آیتم‌ها برای تابع
        // ============================================
        const items = [];
        for (let i = 0; i < itemsCount; i++) {
            const type = getText(formData, `item_type_${i}`);
            const itemTitle = getText(formData, `item_title_${i}`);
            const quantity = Number(formData.get(`item_quantity_${i}`) || 1);
            const unit = getText(formData, `item_unit_${i}`);

            let unitPrice = 0;
            let discount = 0;
            if (canPrice) {
                unitPrice = Number(formData.get(`item_unit_price_${i}`) || 0);
                discount = Number(formData.get(`item_discount_${i}`) || 0);
            }

            items.push({
                item_type: type,
                title: itemTitle || "",
                quantity,
                unit: unit || "",
                unit_price: unitPrice,
                discount,
            });
        }

        // ============================================
        // فراخوانی تابع اتمیک (SECURITY DEFINER)
        // امنیت اینجا تأمین می‌شه: تابع خودش نقش رو چک می‌کنه
        // و برای غیر canPrice قیمت‌ها رو صفر می‌کنه
        // ============================================
        const vat = canPrice && formData.get("vat") === "on";
        const roundingRaw = Number(formData.get("rounding_adjustment") || 0);
        const rounding =
            canPrice && Number.isFinite(roundingRaw) && roundingRaw > 0
                ? Math.round(roundingRaw)
                : 0;

        const supabase = await getSupabase();

        const { data: proformaId, error: rpcErr } = await supabase.rpc(
            "create_proforma_with_items",
            {
                p_contract_id: isFree ? null : contractId,
                p_title: title,
                p_is_free: isFree,
                p_free_customer_name: isFree ? freeCustomerName : null,
                p_free_customer_phone: isFree ? freeCustomerPhone : null,
                p_free_customer_address: isFree ? freeCustomerAddress : null,
                p_items: items,
                p_vat: vat,
                p_rounding: rounding,
            },
        );

        if (rpcErr || !proformaId) {
            console.error("create_proforma_with_items:", rpcErr);
            // ترجمه‌ی خطاهای رایج
            const msg = rpcErr?.message || "خطا در ثبت پیش‌فاکتور.";
            return fail(msg);
        }

        revalidatePath("/dashboard/proforma");

        return {
            ok: true,
            message: canPrice
                ? "پیش‌فاکتور با موفقیت ثبت شد."
                : "پیش‌فاکتور ثبت شد. جهت قیمت‌گذاری به امور مالی ارسال شد.",
            id: proformaId,
            ts: Date.now(),
        };
    } catch (err) {
        console.error("createProformaAction:", err);
        return fail(err.message || "خطا در ثبت پیش‌فاکتور.");
    }
}
