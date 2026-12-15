// middleware.js
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

// 👈 نقشه مسیر به نقش‌های مجاز (بر اساس nav-config)
const ROUTE_ROLES = [
    // کاربران
    { path: "/dashboard/users", roles: ["admin", "CommercialSpecialist"] },
    // ثبت‌نام
    { path: "/dashboard/register", roles: ["admin", "CommercialSpecialist"] },
    // قراردادها
    { path: "/dashboard/contracts", roles: ["admin", "CommercialSpecialist"] },
    // پیش‌فاکتور
    { path: "/dashboard/proforma", roles: ["admin", "CommercialSpecialist"] },
    // وصولی
    { path: "/dashboard/receipts", roles: ["admin", "CommercialSpecialist"] },
    // بررسی نظرات
    {
        path: "/dashboard/reviews",
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
    }, // user فقط برای /dashboard/reviews/new (ثبت نظر) — در ادامه مدیریت می‌شود
    // بررسی تیکت‌ها
    {
        path: "/dashboard/ticketInbox",
        roles: ["admin", "CommercialSpecialist", "MaintenanceSpecialist"],
    },
    // گزارشات (ادمین)
    { path: "/dashboard/reports", roles: ["admin"] },
    // نظرات من (کاربر)
    { path: "/dashboard/my-reviews", roles: ["user"] },
    // درخواست پشتیبانی (کاربر)
    { path: "/dashboard/tickets/new", roles: ["user"] },
    { path: "/dashboard/tickets", roles: ["user"] },
    // پیگیری پشتیبانی (کاربر)
    { path: "/dashboard/my-tickets", roles: ["user"] },
    // فاکتورهای من (کاربر)
    { path: "/dashboard/my-invoices", roles: ["user"] },
    // گزارشات من (کاربر)
    { path: "/dashboard/my-reports", roles: ["user"] },
    // ویرایش اطلاعات (همه)
    {
        path: "/dashboard/profile/edit",
        roles: [
            "admin",
            "user",
            "CommercialSpecialist",
            "MaintenanceSpecialist",
        ],
    },
    // قوانین (همه)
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

// 👈 مسیرهای استثنا (برای user که فقط به reviews/new دسترسی دارد)
const USER_REVIEW_NEW = "/dashboard/reviews/new";

function getAllowedRoles(pathname) {
    // بررسی مسیرهای استثنا اول
    if (pathname === USER_REVIEW_NEW) {
        return ["user"];
    }

    // پیدا کردن نقش‌های مجاز بر اساس پیشوند مسیر
    for (const route of ROUTE_ROLES) {
        if (pathname === route.path || pathname.startsWith(route.path + "/")) {
            return route.roles;
        }
    }

    // اگر مسیری در نقشه نبود، به طور پیش‌فرض همه نقش‌ها مجاز هستند (مثل /dashboard)
    return null;
}

export async function middleware(request) {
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

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;
    const isDashboard = pathname.startsWith("/dashboard");
    const isLogin = pathname === "/login";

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
        // اگر دسترسی ندارد، به داشبورد خودش برگردد
        return redirectTo("/dashboard");
    }

    return response;
}

export const config = {
    matcher: ["/dashboard/:path*", "/login"],
};
