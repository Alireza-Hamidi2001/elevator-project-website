// app/dashboard/receipts/ReceiptList.jsx
import Link from "next/link";
import { FaMoneyBillWave } from "react-icons/fa";
import ReceiptCard from "@/app/components/ReceiptCard";
import { getReceipts } from "@/_lib/services/receipt-service";
import {
    RECEIPT_METHODS,
    RECEIPT_BANKS,
    formatContractNumber,
    fullName,
} from "@/_lib/receipt";

const LIMIT = 10;

function pageHref(page, params) {
    const sp = new URLSearchParams();
    if (params?.contract) sp.set("contract", params.contract);
    if (params?.method) sp.set("method", params.method);
    if (params?.bank) sp.set("bank", params.bank);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return qs ? `/dashboard/receipts?${qs}` : "/dashboard/receipts";
}

function PageLink({ href, disabled, children }) {
    const base =
        "rounded-sm border px-4 py-1.5 text-sm transition-colors duration-200";
    if (disabled) {
        return (
            <span
                aria-disabled="true"
                className={`${base} cursor-not-allowed border-cream-300 text-night-700/40 dark:border-night-700 dark:text-cream-50/30`}
            >
                {children}
            </span>
        );
    }
    return (
        <Link
            href={href}
            className={`${base} border-amber-800/40 bg-amber-800/10 text-amber-800 hover:bg-amber-800/20 dark:text-amber-300`}
        >
            {children}
        </Link>
    );
}

export default async function ReceiptList({ searchParams }) {
    const params = await searchParams;

    const page = Math.max(1, Number(params?.page) || 1);
    const contractId =
        typeof params?.contract === "string" ? params.contract : null;
    const method = RECEIPT_METHODS.includes(params?.method)
        ? params.method
        : null;
    const bank = RECEIPT_BANKS.includes(params?.bank) ? params.bank : null;
    const q = typeof params?.q === "string" ? params.q.trim() || null : null;

    let result;
    try {
        result = await getReceipts({
            page,
            limit: LIMIT,
            contractId,
            method,
            bank,
            q,
        });
    } catch (error) {
        console.error("ReceiptList:", error);
        return (
            <div className="w-full px-4 py-3 rounded-sm text-xs sm:text-sm font-medium text-red-500 border border-red-600/20 bg-red-600/10 shadow-sm">
                خطا در دریافت وصولی‌ها. لطفا صفحه را رفرش کنید و درصورت برطرف
                نشدن با پشتیبان تماس بگیرید.
            </div>
        );
    }

    const { receipts, total, totalPages } = result;

    return (
        <div className="space-y-3 sm:space-y-4">
            <p className="w-fit rounded-full mx-auto sm:mx-0 px-2 sm:px-3 py-1 text-xs sm:text-sm border border-amber-800/50 bg-amber-800/10 dark:bg-amber-800/30 text-amber-600 dark:text-amber-400">
                مجموع {total.toLocaleString("fa-IR")} وصولی
            </p>

            {receipts.map((receipt) => (
                <ReceiptCard
                    key={receipt.id}
                    receipt={receipt}
                    contractNumberLabel={formatContractNumber(
                        receipt.contracts?.contract_number,
                    )}
                    customerName={
                        fullName(receipt.contracts?.profiles) || "کاربر نامشخص"
                    }
                />
            ))}

            {receipts.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center dark:border-night-700 dark:bg-night-800">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-200/70 text-xl text-night-700/60 dark:bg-night-700 dark:text-cream-50/50">
                        <FaMoneyBillWave />
                    </span>
                    <p className="text-sm text-night-700/70 dark:text-cream-50/60">
                        هیچ وصولی‌ای یافت نشد.
                    </p>
                </div>
            )}

            {totalPages > 1 && (
                <nav
                    aria-label="صفحه‌بندی"
                    className="flex items-center justify-between gap-3 pt-2"
                >
                    <PageLink
                        href={pageHref(page + 1, params)}
                        disabled={page >= totalPages}
                    >
                        صفحه‌ی بعد
                    </PageLink>
                    <span className="text-xs text-night-700/60 dark:text-cream-50/60">
                        صفحه {page.toLocaleString("fa-IR")} از{" "}
                        {totalPages.toLocaleString("fa-IR")}
                    </span>
                    <PageLink
                        href={pageHref(page - 1, params)}
                        disabled={page <= 1}
                    >
                        صفحه‌ی قبل
                    </PageLink>
                </nav>
            )}
        </div>
    );
}
