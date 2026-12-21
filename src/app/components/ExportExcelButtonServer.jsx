// app/components/ExportExcelButtonServer.jsx
// Server component — searchParams رو await می‌کنه و به ExportExcelButton می‌ده
import ExportExcelButton from "./ExportExcelButton";

export default async function ExportExcelButtonServer({
    href,
    searchParams,
    paramsKeys = [],
}) {
    const resolved = (await searchParams) || {};
    const params = {};
    for (const k of paramsKeys) {
        if (resolved[k]) params[k] = resolved[k];
    }
    return (
        <ExportExcelButton
            href={href}
            params={params}
        />
    );
}
