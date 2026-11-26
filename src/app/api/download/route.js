// app/api/download/route.js
import { NextResponse } from "next/server";

export async function GET() {
    const fileUrl =
        "https://uqxbogquqlphmvgtmwsk.supabase.co/storage/v1/object/public/resume/Abadis-2.pdf";

    const res = await fetch(fileUrl);

    if (!res.ok) {
        return NextResponse.json({ error: "فایل پیدا نشد" }, { status: 404 });
    }

    const blob = await res.blob();

    return new NextResponse(blob, {
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'attachment; filename="Abadis-2.pdf"',
            "Cache-Control": "public, max-age=3600",
        },
    });
}
