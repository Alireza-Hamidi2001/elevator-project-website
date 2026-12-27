// app/dashboard/proforma/ProformaList.jsx
import { getCurrentProfile } from "@/_lib/services/profile-service";
import { getProformas } from "@/_lib/services/proforma-service";
import ProformaCard from "@/app/components/ProformaCard";
import { FaFileInvoiceDollar } from "react-icons/fa";

export default async function ProformaList({ searchParams }) {
    const resolvedParams = await searchParams;
    const statusParam = resolvedParams?.status;
    const status = statusParam && statusParam !== "all" ? statusParam : null;
    const q = resolvedParams?.q?.trim() || null;
    const page = Number(resolvedParams?.page) || 1;
    const limit = 10;

    const profile = await getCurrentProfile();
    const viewerRole = profile?.role ?? "user";

    let result;
    try {
        result = await getProformas({ page, limit, status, q });
    } catch (error) {
        console.error("ProformaList:", error);
        return (
            <div className="p-6 text-red-500">خطا در دریافت پیش‌فاکتورها.</div>
        );
    }

    const { proformas } = result;
    return (
        <div className="space-y-3 sm:space-y-4">
            {proformas.map((p) => (
                <ProformaCard
                    key={p.id}
                    proforma={p}
                    viewerRole={viewerRole}
                    isOwner={false}
                    items={p.proforma_items ?? []}
                    variant="list"
                />
            ))}

            {proformas.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaFileInvoiceDollar />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ پیش‌فاکتوری یافت نشد.
                    </p>
                </div>
            )}
        </div>
    );
}
