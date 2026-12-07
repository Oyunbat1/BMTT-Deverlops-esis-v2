/** Who can sign in. admin: everything · editor: day-to-day catalog work · partner: their own window. */
export type Role = "admin" | "editor" | "partner";

export const ROLE_LABEL: Record<Role, string> = { admin: "Админ", editor: "Редактор", partner: "Түнш" };
