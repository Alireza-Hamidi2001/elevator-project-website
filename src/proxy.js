// proxy.js
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const ROUTE_ROLES = [
    // ─── admin / Commercial ───
    { path: "/dashboard/users", roles: ["admin", "CommercialSpecialist"] },
    { path: "/dashboard/register", roles: ["admin", "CommercialSpecialist"] },
    { path: "/dashboard/contracts", roles: ["admin", "CommercialSpecialist"] },
    {
        path: "/dashboard/proforma",
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
    },
    { path: "/dashboard/receipts", roles: ["admin", "CommercialSpecialist"] },
    {
        path: "/dashboard/ticketInbox",
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
    },
    { path: "/dashboard/reports", roles: ["admin"] },

    // ─── user ───
    { path: "/dashboard/my-contracts", roles: ["user"] },
    { path: "/dashboard/my-proformas", roles: ["user"] },
    { path: "/dashboard/my-receipts", roles: ["user"] },
    { path: "/dashboard/review", roles: ["user"] },
    { path: "/dashboard/tickets", roles: ["user"] },
    { path: "/dashboard/my-tickets", roles: ["user"] },
    { path: "/dashboard/my-invoices", roles: ["user"] },
    { path: "/dashboard/my-reports", roles: ["user"] },

    // ─── admin / Commercial / Maintenance ───
    {
        path: "/dashboard/reviews",
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
    },

    // ─── همه ───
    {
        path: "/dashboard/edit",
        roles: [
            "admin",
            "user",
            "CommercialSpecialist",
            "MaintenanceSpecialist",
        ],
    },
    {
        path: "/dashboard/rules",
        roles: [
            "admin",
            "user",
            "CommercialSpecialist",
            "MaintenanceSpecialist",
        ],
    },
];

function getAllowedRoles(pathname) {
    const sorted = [...ROUTE_ROLES].sort(
        (a, b) => b.path.length - a.path.length,
    );

    for (const route of sorted) {
        if (pathname === route.path || pathname.startsWith(route.path + "/")) {
            return route.roles;
        }
    }

    if (pathname === "/dashboard") {
        return [
            "admin",
            "user",
            "CommercialSpecialist",
            "MaintenanceSpecialist",
        ];
    }

    // هر مسیر تعریف‌نشده‌ای غیرمجاز است
    return [];
}

export async function proxy(request) {
    console.log("🔥 PROXY RUNNING:", request.nextUrl.pathname);

    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll(list) {
                    list.forEach(({ name, value }) =>
                        request.cookies.set(name, value),
                    );

                    response = NextResponse.next({ request });

                    list.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options),
                    );
                },
            },
        },
    );

    const redirectTo = (path) => {
        const url = request.nextUrl.clone();
        const [pathname, search] = path.split("?");

        url.pathname = pathname;
        url.search = search ? `?${search}` : "";

        const res = NextResponse.redirect(url);

        response.cookies.getAll().forEach((c) => res.cookies.set(c));

        return res;
    };

    const { pathname } = request.nextUrl;
    const isDashboard = pathname.startsWith("/dashboard");
    const isLogin = pathname === "/login";

    const {
        data: { user },
    } = await supabase.auth.getUser();

    // ۱. اگر لاگین نکرده و به داشبورد می‌رود → لاگین
    if (!user) {
        return isDashboard ? redirectTo("/login") : response;
    }

    // ۲. دریافت نقش و وضعیت کاربر
    const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", user.id)
        .single();

    if (!profile || !profile.is_active) {
        await supabase.auth.signOut();
        return isLogin ? response : redirectTo("/login?error=inactive");
    }

    // ۳. اگر لاگین کرده و به /login می‌رود → /dashboard
    if (isLogin) {
        return redirectTo("/dashboard");
    }

    // ۴. بررسی دسترسی بر اساس نقش
    const allowedRoles = getAllowedRoles(pathname);
    if (allowedRoles && !allowedRoles.includes(profile.role)) {
        // 404 — پنهان‌کردن وجود مسیر
        return NextResponse.rewrite(new URL("/not-found", request.url), {
            status: 404,
        });
    }

    return response;
}

export const config = {
    matcher: ["/dashboard/:path*", "/login"],
};
