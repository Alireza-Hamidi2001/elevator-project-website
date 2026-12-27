// app/dashboard/contracts/ContractList.jsx
import ContractCard from "@/app/components/ContractCard";
import { getContracts } from "@/_lib/services/contract-service";
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { FaFileContract } from "react-icons/fa";

export default async function ContractList({ searchParams }) {
    const resolvedParams = await searchParams;

    const statusParam = resolvedParams?.status;
    const status = statusParam && statusParam !== "all" ? statusParam : null;
    const q = resolvedParams?.q?.trim() || null;
    const page = Math.max(1, Number(resolvedParams?.page) || 1);
    const limit = 5;

    let profile;
    let result;
    try {
        [profile, result] = await Promise.all([
            getCurrentProfile(),
            getContracts({ page, limit, status, q }),
        ]);
    } catch (error) {
        console.error("ContractList:", error);
        return <div className="p-6 text-red-500">خطا در دریافت قراردادها.</div>;
    }

    const viewerRole = profile?.role ?? "user";
    const { contracts } = result;

    return (
        <div className="space-y-3 sm:space-y-4">
            {contracts.map((contract) => (
                <ContractCard
                    key={contract.id}
                    contract={contract}
                    viewerRole={viewerRole}
                    variant="list"
                />
            ))}

            {contracts.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaFileContract />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ قراردادی یافت نشد.
                    </p>
                </div>
            )}
        </div>
    );
}
