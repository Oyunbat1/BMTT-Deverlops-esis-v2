import "server-only";
import type { Role } from "./roles";

/*
 * Test accounts for the design phase. These are seed values for this app only,
 * not anyone's real credentials. Sign in with them on /signin or the Нэвтрэх dialog.
 *
 * Demo sign-in works in development, and in production only when DEMO_AUTH=1.
 * Phase 2 replaces checkDemoCredentials with v1's checks:
 *   partner  → HUB_ENTRY_SOURCE_CREDENTIALS + HUB_ENTRY_SOURCES (developer-esis /api/login)
 *   admin    → real staff accounts
 */
export type DemoAccount = { username: string; password: string; role: Role; name: string; org?: string };

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { username: "admin", password: "admin-sGiXoHjc34", role: "admin", name: "Админ (жишээ)" },
  { username: "editor", password: "editor-rYXh20V2i5", role: "editor", name: "Редактор (жишээ)" },
  { username: "partner", password: "partner-IYjDmgNEz8", role: "partner", name: "Жишээ түнш ХХК", org: "Жишээ түнш ХХК" },
];
