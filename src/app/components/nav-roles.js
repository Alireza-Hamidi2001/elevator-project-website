// components/nav-roles.js
import { getAllowedRoles } from "@/_lib/access";

export function deriveNavRoles(items) {
    return items.map((item) => {
        if (item.children?.length) {
            const children = item.children.map((c) => ({
                ...c,
                roles: getAllowedRoles(c.href),
            }));
            const roles = [...new Set(children.flatMap((c) => c.roles))];
            return { ...item, roles, children };
        }
        return { ...item, roles: getAllowedRoles(item.href) };
    });
}