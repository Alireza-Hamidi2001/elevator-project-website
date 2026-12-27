// app/dashboard/users/[id]/UserContracts.jsx
import ContractCard from "@/app/components/ContractCard";
import { getContractsByUser } from "@/_lib/services/contract-service";
import { FaFileContract } from "react-icons/fa";

export default async function UserContracts({ userId, viewerRole }) {
    let contracts;
    try {
        contracts = await getContractsByUser(userId);
    } catch (error) {
        console.error("UserContracts:", error);
        return (
            <div
                role="alert"
                className="rounded-md border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-600 dark:text-rose-300"
            >
                خطا در دریافت قراردادها.
            </div>
        );
    }

    return (
        <section className="rounded-md border border-cream-300 bg-white p-3 shadow-sm dark:border-night-700 dark:bg-night-800 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-night-900 dark:text-cream-50 sm:mb-4">
                <FaFileContract
                    aria-hidden="true"
                    className="h-4 w-4 text-night-700/50 dark:text-cream-50/50"
                />
                قراردادها
                <span className="rounded-full bg-night-700/5 px-2 py-0.5 text-xs font-normal text-night-700/70 dark:bg-cream-50/10 dark:text-cream-50/70">
                    {contracts.length.toLocaleString("fa-IR")}
                </span>
            </h2>

            {contracts.length === 0 ? (
                <p className="rounded-sm border border-dashed border-cream-300 bg-white px-3 py-5 text-center text-xs text-night-700/60 dark:border-night-700 dark:bg-night-800 dark:text-cream-50/50">
                    قراردادی برای این کاربر ثبت نشده.
                </p>
            ) : (
                <div className="space-y-3">
                    {contracts.map((c) => (
                        <ContractCard
                            key={c.id}
                            contract={c}
                            viewerRole={viewerRole}
                            variant="embedded"
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
