// @/_lib/searchParams.js
import { parseContractFilter } from "@/_lib/contractFilter";

const DEFAULT_PAGE = 1;

/**
 * searchParams خام Next.js را به یک شیء نرمال‌شده تبدیل می‌کند.
 */
export async function resolveUserListParams(searchParams) {
    const resolvedParams = await searchParams;

    const page = Math.max(1, Number(resolvedParams?.page) || DEFAULT_PAGE);
    const contractFilter = parseContractFilter(resolvedParams?.contract);

    return {
        resolvedParams,
        page,
        contractFilter,
        // برای استفاده در Suspense key
        pageKey: String(page),
        contractKey: contractFilter ?? "all",
    };
}
