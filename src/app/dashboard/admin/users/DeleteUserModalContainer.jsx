// app/dashboard/admin/users/DeleteUserModalContainer.jsx
"use client";

import { useDeleteUser } from "./useDeleteUser";
import DeleteUserModal from "./userActionMenu/DeleteUserModal";

/**
 * Container: منطق (هوک) رو به UI خالص وصل می‌کنه.
 * از این کامپوننت در صفحه‌ی لیست کاربران استفاده کن.
 */
export default function DeleteUserModalContainer({ user, open, onClose }) {
    const {
        confirmText,
        setConfirmText,
        pending,
        isConfirmed,
        handleDelete,
        requiredText,
    } = useDeleteUser(user, open, onClose);

    return (
        <DeleteUserModal
            open={open}
            onClose={onClose}
            user={user}
            confirmText={confirmText}
            onConfirmTextChange={setConfirmText}
            requiredText={requiredText}
            isConfirmed={isConfirmed}
            pending={pending}
            onDelete={handleDelete}
        />
    );
}
