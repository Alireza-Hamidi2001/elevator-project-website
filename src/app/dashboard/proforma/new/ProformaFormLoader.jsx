// app/dashboard/proforma/new/ProformaFormLoader.jsx
import { getSupabase } from "@/_lib/services/_shared";
import ProformaForm from "./ProformaForm";

export default async function ProformaFormLoader({ searchParams }) {
    const resolvedParams = await searchParams;
    const preselectedContractId = resolvedParams?.contract || null;

    const supabase = await getSupabase();

    // فقط قراردادهای active
    const { data: contracts, error } = await supabase
        .from("contracts")
        .select(
            "id, contract_number, user_id, status, profiles:user_id(first_name,last_name,avatar_url,phone)",
        )
        .eq("status", "active")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("ProformaFormLoader:", error);
        return <div className="p-6 text-red-500">خطا در دریافت قراردادها.</div>;
    }

    const list = (contracts ?? []).map((c) => ({
        id: c.id,
        contract_number: c.contract_number,
        user_name:
            `${c.profiles?.first_name ?? ""} ${
                c.profiles?.last_name ?? ""
            }`.trim() || "کاربر نامشخص",
        user_avatar: c.profiles?.avatar_url ?? null,
        user_initial: c.profiles?.first_name?.charAt(0) || "?",
        user_phone: c.profiles?.phone ?? null,
        status: c.status,
    }));

    return (
        <ProformaForm
            contracts={list}
            preselectedContractId={preselectedContractId}
        />
    );
}
