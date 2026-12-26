// app/dashboard/proforma/new/ProformaFormLoader.jsx
import { getActiveContractsForProforma } from "@/_lib/services/contract-service";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import ProformaForm from "./ProformaForm";

export default async function ProformaFormLoader({ searchParams }) {
    const resolvedParams = await searchParams;
    const preselectedContractId = resolvedParams?.contract || null;

    const [contracts, profile] = await Promise.all([
        getActiveContractsForProforma().catch((e) => {
            console.error("ProformaFormLoader:", e);
            return null;
        }),
        getCurrentProfile(),
    ]);

    if (contracts === null) {
        return <div className="p-6 text-red-500">خطا در دریافت قراردادها.</div>;
    }

    const canPrice = ["admin", "CommercialSpecialist"].includes(profile?.role);

    return (
        <ProformaForm
            contracts={contracts}
            preselectedContractId={preselectedContractId}
            canPrice={canPrice}
        />
    );
}
