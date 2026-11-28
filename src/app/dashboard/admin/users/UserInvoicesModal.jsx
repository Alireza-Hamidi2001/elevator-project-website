// app/dashboard/admin/users/UserInvoicesModal.jsx
// ⚠️ بدون "use client" — این یک Server Component است
import { createClient } from "@/lib/supabase/server";
import UserInvoicesModalClient from "./UserInvoicesModalClient";
export default async function UserInvoicesModal({ user, open, onClose }) {
    let initialInvoices = [];

    if (open && user?.id) {
        const supabase = await createClient();
        const { data } = await supabase
            .from("invoices")
            .select(
                `
                id,
                issued_date,
                issued_time,
                total_discount,
                grand_total,
                created_at,
                invoice_items ( id, description, price, discount, final_price ),
                payments ( id, amount, payment_date, method, note )
            `,
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        initialInvoices = data ?? [];
    }

    return (
        <UserInvoicesModalClient
            user={user}
            open={open}
            onClose={onClose}
            initialInvoices={initialInvoices}
        />
    );
}
