// app/api/login/route.js
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { toAuthEmail } from "@/_lib/auth";

export async function POST(request) {
    const formData = await request.formData();
    const phone = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");
    const email = toAuthEmail(phone);

    if (!/^09\d{9}$/.test(phone)) {
        return NextResponse.json(
            { ok: false, message: "شماره موبایل معتبر نیست." },
            { status: 400 },
        );
    }
    if (password.length < 6) {
        return NextResponse.json(
            { ok: false, message: "رمز عبور باید حداقل ۶ کاراکتر باشد." },
            { status: 400 },
        );
    }

    let response = NextResponse.json({
        ok: true,
        message: "ورود موفق.",
        redirectTo: "/dashboard",
    });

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
                    response = NextResponse.json({
                        ok: true,
                        message: "ورود موفق.",
                        redirectTo: "/dashboard",
                    });
                    list.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options),
                    );
                },
            },
        },
    );

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        if (error.message.includes("Invalid login credentials")) {
            return NextResponse.json(
                { ok: false, message: "شماره موبایل یا رمز عبور اشتباه است." },
                { status: 401 },
            );
        }
        if (error.message.includes("Email not confirmed")) {
            return NextResponse.json(
                {
                    ok: false,
                    message:
                        "ایمیل حساب تایید نشده است. با پشتیبانی تماس بگیرید.",
                },
                { status: 401 },
            );
        }
        if (error.status === 429) {
            return NextResponse.json(
                {
                    ok: false,
                    message: "تعداد تلاش‌ها زیاد است. کمی بعد امتحان کنید.",
                },
                { status: 429 },
            );
        }
        return NextResponse.json(
            { ok: false, message: "خطایی رخ داد. دوباره تلاش کنید." },
            { status: 500 },
        );
    }

    response.cookies.set("welcome_toast", "1", {
        maxAge: 10,
        path: "/",
        sameSite: "lax",
    });

    return response;
}
