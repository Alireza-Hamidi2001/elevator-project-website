// app/dashboard/contracts/new/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { createContract } from "@/_lib/services/contract-service";
import { getSupabase } from "@/_lib/services/_shared";

const getText = (formData, key) => formData.get(key)?.toString().trim() || null;

const getOptionalNumber = (formData, key) =>
    Number(formData.get(key) || 0) || null;

const getAmount = (formData, key) => Number(formData.get(key) || 0);

const fail = (message, errors = null) => ({
    ok: false,
    message,
    ts: Date.now(),
    errors,
});

function readContract(formData, userId) {
    const unitPrice = getAmount(formData, "unit_price");
    const discountAmount = getAmount(formData, "discount_amount");
    const durationMonths = Number(formData.get("duration_months") || 0);
    const totalAmount = Math.max(
        0,
        (unitPrice - discountAmount) * durationMonths,
    );
    return {
        user_id: userId,
        start_date: getText(formData, "start_date"),
        end_date: getText(formData, "end_date"),
        duration_months: getOptionalNumber(formData, "duration_months"),
        service_level: getText(formData, "service_level") || "standard",
        other_service_level: getText(formData, "other_service_level"),
        address: getText(formData, "address"),
        unit_price: unitPrice,
        discount_percent: discountAmount,
        monthly_total: 0,
        total_amount: totalAmount,
        status: "draft",
    };
}

function readEquipment(formData, contractId) {
    const count = Number(formData.get("equipment_count") || 0);

    return Array.from({ length: count }, (_, i) => ({
        contract_id: contractId,
        device_type: getText(formData, `device_type_${i}`),
        quantity: Number(formData.get(`quantity_${i}`) || 1),
        usage_type: getText(formData, `usage_type_${i}`),
        capacity_persons: getOptionalNumber(formData, `capacity_persons_${i}`),
        capacity_kg: getOptionalNumber(formData, `capacity_kg_${i}`),
        stops_count: getOptionalNumber(formData, `stops_count_${i}`),
        door_type: getText(formData, `door_type_${i}`),
    }));
}

// اعتبارسنجی سمت سرور
function validateContract(formData) {
    const errors = {};

    const userId = getText(formData, "user_id");
    if (!userId) errors.user_id = "این فیلد الزامی است";

    const startDate = getText(formData, "start_date");
    if (!startDate) errors.start_date = "این فیلد الزامی است";

    const endDate = getText(formData, "end_date");
    if (!endDate) errors.end_date = "این فیلد الزامی است";

    const durationMonths = Number(formData.get("duration_months") || 0);
    if (!durationMonths || durationMonths <= 0) {
        errors.duration_months = "این فیلد الزامی است";
    }

    const serviceLevel = getText(formData, "service_level");
    if (!serviceLevel) errors.service_level = "این فیلد الزامی است";
    if (serviceLevel === "other" && !getText(formData, "other_service_level")) {
        errors.other_service_level = "این فیلد الزامی است";
    }

    const address = getText(formData, "address");
    if (!address) errors.address = "این فیلد الزامی است";

    const unitPrice = Number(formData.get("unit_price") || 0);
    if (!unitPrice || unitPrice <= 0) {
        errors.unit_price = "این فیلد الزامی است";
    }

    const discountAmount = Number(formData.get("discount_amount") || 0);
    if (discountAmount > unitPrice) {
        errors.discount_amount = "تخفیف نمی‌تواند بیشتر از قیمت واحد باشد";
    }

    // تجهیزات
    const equipmentCount = Number(formData.get("equipment_count") || 0);
    if (equipmentCount <= 0) {
        errors.equipment = "حداقل یک تجهیز لازم است";
    } else {
        for (let i = 0; i < equipmentCount; i++) {
            if (!getText(formData, `device_type_${i}`)) {
                errors[`equipment_${i}_device_type`] = "این فیلد الزامی است";
            }
            const qty = Number(formData.get(`quantity_${i}`) || 0);
            if (!qty || qty <= 0) {
                errors[`equipment_${i}_quantity`] = "این فیلد الزامی است";
            }
            if (!getText(formData, `usage_type_${i}`)) {
                errors[`equipment_${i}_usage_type`] = "این فیلد الزامی است";
            }
            const cp = Number(formData.get(`capacity_persons_${i}`) || 0);
            if (!cp || cp <= 0) {
                errors[`equipment_${i}_capacity_persons`] =
                    "این فیلد الزامی است";
            }
            const ck = Number(formData.get(`capacity_kg_${i}`) || 0);
            if (!ck || ck <= 0) {
                errors[`equipment_${i}_capacity_kg`] = "این فیلد الزامی است";
            }
            const sc = Number(formData.get(`stops_count_${i}`) || 0);
            if (!sc || sc <= 0) {
                errors[`equipment_${i}_stops_count`] = "این فیلد الزامی است";
            }
            if (!getText(formData, `door_type_${i}`)) {
                errors[`equipment_${i}_door_type`] = "این فیلد الزامی است";
            }
        }
    }

    return errors;
}

export async function createContractAction(prevState, formData) {
    try {
        // اعتبارسنجی سمت سرور
        const errors = validateContract(formData);
        if (Object.keys(errors).length > 0) {
            return fail(
                `${Object.keys(errors).length.toLocaleString(
                    "fa-IR",
                )} فیلد الزامی تکمیل نشده است.`,
                errors,
            );
        }

        const userId = getText(formData, "user_id");
        const contractId = await createContract(readContract(formData, userId));

        const equipment = readEquipment(formData, contractId);
        if (equipment.length) {
            const supabase = await getSupabase();
            const { error } = await supabase
                .from("contract_equipment")
                .insert(equipment);

            if (error) {
                console.error("insert contract_equipment:", error);
                revalidatePath("/dashboard/contracts");
                return fail(
                    "قرارداد ثبت شد ولی تجهیزات ذخیره نشد. قرارداد را دوباره ثبت نکنید.",
                );
            }
        }

        revalidatePath("/dashboard/contracts");
        return {
            ok: true,
            message: "قرارداد با موفقیت ثبت شد.",
            ts: Date.now(),
        };
    } catch (err) {
        console.error("createContractAction:", err);
        return fail(err.message || "خطا در ثبت قرارداد.");
    }
}
