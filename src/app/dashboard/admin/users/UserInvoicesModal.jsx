// app/dashboard/admin/users/UserInvoicesModal.jsx
// ⚠️ Server Component
import { getInvoicesByUser } from "@/_lib/services/invoice-service";
import UserInvoicesModalClient from "./UserInvoicesModalClient";

export default async function UserInvoicesModal({ user, open, onClose }) {
    let initialInvoices = [];

    if (open && user?.id) {
        try {
            initialInvoices = await getInvoicesByUser(user.id);
        } catch (e) {
            console.error("UserInvoicesModal fetch error:", e);
            initialInvoices = [];
        }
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
