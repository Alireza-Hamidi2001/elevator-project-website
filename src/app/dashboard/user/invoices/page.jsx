// app/dashboard/user/invoices/page.jsx
import { almarai, estedad } from "@/app/_fonts/fonts";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import UserInvoicesList from "./UserInvoicesList";

export const metadata = { title: "فاکتورهای من" };

export default async function MyInvoicesPage() {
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
        console.error(error);
    }

    return (
        <div className="overflow-auto py-6 px-6 text-night-700 dark:text-cream-50 h-[calc(100vh-4rem)] bg-white dark:bg-night-900 shadow-sm">
            <div>
                <header className="mb-6">
                    <h1
                        className={`${almarai.className} text-xl sm:text-2xl font-bold text-night-900 dark:text-cream-50`}
                    >
                        فاکتورهای من
                    </h1>
                    <p
                        className={`${estedad.className} mt-1 text-sm text-night-700/60 dark:text-cream-50/60`}
                    >
                        لیست فاکتورهای صادر شده برای شما
                    </p>
                </header>

                <section className="mb-8">
                    <UserInvoicesList
                        invoices={invoices || []}
                        profile={profile}
                    />
                </section>

                <footer className="mt-10 pt-5 border-t border-night-700/10 dark:border-cream-50/10 text-sm text-night-700/60 dark:text-cream-50/50">
                    <p className={`${estedad.className}`}>
                        در صورت وجود هرگونه مغایرت در فاکتورها،  با {" "}
                        <strong className="font-bold text-night-900 dark:text-cream-50">
                            پشتیبانی
                        </strong>{" "}
                        در تماس باشید.
                    </p>
                </footer>
            </div>
        </div>
    );
}
