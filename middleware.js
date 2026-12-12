// middleware.js
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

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

    // ─────────────────────────────────────────────
    // ۱. اعتبارسنجی کامل کاربر (امن — توکن در سرور validate می‌شود)
    // ─────────────────────────────────────────────
    const t0 = performance.now();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    const t1 = performance.now();

    const { pathname } = request.nextUrl;

    const isDashboard = pathname.startsWith("/dashboard");
    const isAdminArea = pathname.startsWith("/dashboard/admin");
    const isUserArea = pathname.startsWith("/dashboard/user");
    const isLogin = pathname === "/login";

    if (!user) {
        return isDashboard ? redirectTo("/login") : response;
    }

    // ─────────────────────────────────────────────
    // ۲. دریافت نقش و وضعیت کاربر
    // ─────────────────────────────────────────────
    const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", user.id)
        .single();

    const isActiveAdmin = profile?.is_active && profile.role === "admin";
    const isActiveUser = profile?.is_active && profile.role === "user";

    if (!profile || !profile.is_active) {
        await supabase.auth.signOut();

        return isLogin ? response : redirectTo("/login?error=inactive");
    }

    if (isLogin) {
        return redirectTo(
            isActiveAdmin ? "/dashboard/admin" : "/dashboard/user",
        );
    }

    if (isAdminArea && !isActiveAdmin) {
        return redirectTo("/dashboard/user");
    }

    if (isUserArea && !isActiveUser) {
        return redirectTo("/dashboard/admin");
    }

    if (pathname === "/dashboard" || pathname === "/dashboard/") {
        return redirectTo(
            isActiveAdmin ? "/dashboard/admin" : "/dashboard/user",
        );
    }
    const t2 = performance.now();
    console.log(
        `[mw] ${pathname} getUser=${(t1 - t0) | 0}ms profile=${
            (t2 - t1) | 0
        }ms`,
    );

    return response;
}

export const config = {
    matcher: ["/dashboard/:path*", "/login"],
};
