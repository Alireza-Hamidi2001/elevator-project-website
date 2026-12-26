// _lib/access.js
export const ROLE = {
    ADMIN: "admin",
    USER: "user",
    COMMERCIAL: "CommercialSpecialist",
    MAINTENANCE: "MaintenanceSpecialist",
};
const { ADMIN, USER, COMMERCIAL, MAINTENANCE } = ROLE;

export const ALL_ROLES = [ADMIN, USER, COMMERCIAL, MAINTENANCE];
const STAFF = [ADMIN, COMMERCIAL];
const STAFF_ALL = [ADMIN, COMMERCIAL, MAINTENANCE];
const ONLY_USER = [USER];

export const ACCESS_RULES = [
    { path: "/dashboard", exact: true, roles: ALL_ROLES },

    // ───── کارکنان ─────
    { path: "/dashboard/users", roles: STAFF },
    { path: "/dashboard/register", roles: STAFF },
    { path: "/dashboard/contracts", roles: STAFF },
    { path: "/dashboard/proforma", roles: STAFF },
    { path: "/dashboard/receipts", roles: STAFF },
    { path: "/dashboard/reviews", roles: STAFF_ALL },
    { path: "/dashboard/ticketInbox", roles: STAFF_ALL },
    { path: "/dashboard/reports", roles: [ADMIN] },

    // ───── فقط کاربر عادی ─────
    { path: "/dashboard/review", roles: ONLY_USER },
    { path: "/dashboard/reviews/new", roles: ONLY_USER },
    { path: "/dashboard/my-reviews", roles: ONLY_USER },
    { path: "/dashboard/my-contracts", roles: ONLY_USER },
    { path: "/dashboard/my-proformas", roles: ONLY_USER },
    { path: "/dashboard/my-receipts", roles: ONLY_USER },
    { path: "/dashboard/my-invoices", roles: ONLY_USER },
    { path: "/dashboard/my-reports", roles: ONLY_USER },
    { path: "/dashboard/my-tickets", roles: ONLY_USER },
    { path: "/dashboard/tickets", roles: ONLY_USER },

    // ───── مشترک ─────
    { path: "/dashboard/edit", roles: ALL_ROLES },
    { path: "/dashboard/profile/edit", roles: ALL_ROLES },
    { path: "/dashboard/rules", roles: ALL_ROLES },
];

const RULES = ACCESS_RULES.map((r) => ({
    ...r,
    key: r.path.toLowerCase(),
})).sort((a, b) => b.key.length - a.key.length);

export function normalizePath(pathname) {
    let p;
    try {
        p = decodeURIComponent(String(pathname));
    } catch {
        return null;
    }
    const out = [];
    for (const seg of p.replace(/\\/g, "/").split("/")) {
        if (seg === "" || seg === ".") continue;
        if (seg === "..") {
            out.pop();
            continue;
        }
        out.push(seg.toLowerCase());
    }
    return "/" + out.join("/");
}

export function getAllowedRoles(pathname) {
    const p = normalizePath(pathname);
    if (p === null) return [];
    for (const r of RULES) {
        if (r.exact ? p === r.key : p === r.key || p.startsWith(r.key + "/")) {
            return r.roles;
        }
    }
    return [];
}

export const isKnownRole = (role) => ALL_ROLES.includes(role);

export const canAccess = (role, pathname) =>
    isKnownRole(role) && getAllowedRoles(pathname).includes(role);
