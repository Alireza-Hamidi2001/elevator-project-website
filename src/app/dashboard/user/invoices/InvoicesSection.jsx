// app/dashboard/user/invoices/InvoicesSection.jsx
import { createClient } from "@/_lib/supabase/server";
import { redirect } from "next/navigation";
import UserInvoicesList from "./UserInvoicesList";

export default async function InvoicesSection() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, phone, address")
        .eq("id", user.id)
        .single();

    const { data: invoices, error } = await supabase
        .from("invoices")
        .select(
            `
            id,
            issued_date,
            issued_time,
            total_discount,
            grand_total,
            created_at,
            invoice_items ( id, description, price, discount, final_price )
        `,
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        // لاگ کامل برای دیباگ
        console.error("[InvoicesSection] Supabase error:", {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code,
            full: error,
        });

        // به کاربر پیام بده تا لیست خالی گمراه‌کننده نبیند
        return (
            <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-900/50 p-4 text-red-700 dark:text-red-400 text-sm">
                خطا در دریافت فاکتورها. لطفاً بعداً دوباره تلاش کنید.
            </div>
        );
    }

    return (
        <UserInvoicesList
            invoices={invoices || []}
            profile={profile}
        />
    );
}
