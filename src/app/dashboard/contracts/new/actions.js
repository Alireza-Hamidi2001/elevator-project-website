// app/dashboard/contracts/new/actions.js
"use server";

import { revalidatePath } from "next/cache";
import { createContract } from "@/_lib/services/contract-service";
import { getSupabase } from "@/_lib/services/_shared";

const getText = (formData, key) => formData.get(key)?.toString().trim() || null;

// خالی یا صفر => null
const getOptionalNumber = (formData, key) =>
    Number(formData.get(key) || 0) || null;

// خالی => 0
const getAmount = (formData, key) => Number(formData.get(key) || 0);

const fail = (message) => ({ ok: false, message, ts: Date.now() });

function readContract(formData, userId) {
    return {
        user_id: userId,
        start_date: getText(formData, "start_date"),
        end_date: getText(formData, "end_date"),
        duration_months: getOptionalNumber(formData, "duration_months"),
        service_level: getText(formData, "service_level") || "standard",
        other_service_level: getText(formData, "other_service_level"),
        unit_price: getAmount(formData, "unit_price"),
        discount_percent: getAmount(formData, "discount_percent"),
        monthly_total: getAmount(formData, "monthly_total"),
        total_amount: getAmount(formData, "total_amount"),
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

export async function createContractAction(prevState, formData) {
    try {
        const userId = getText(formData, "user_id");
        if (!userId) return fail("کاربر انتخاب نشده.");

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
