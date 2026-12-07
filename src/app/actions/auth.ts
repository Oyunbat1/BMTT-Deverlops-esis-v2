"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { createSession, deleteSession } from "@/lib/session";

export type SignInState = { error: string } | null;

const demoEnabled = () => process.env.NODE_ENV !== "production" || process.env.DEMO_AUTH === "1";

/** Constant-time comparison of two strings of any length. */
function same(a: string, b: string) {
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(a), h(b));
}

/** Only same-site paths; never "//evil.example" or "/\\evil". */
function safeNext(next: string) {
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const username = String(form.get("username") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? ""));

  if (!username || !password) return { error: "Нэвтрэх нэр болон нууц үгээ оруулна уу." };
  if (!demoEnabled()) return { error: "Нэвтрэлт одоогоор идэвхгүй байна." };

  const account = DEMO_ACCOUNTS.find((a) => a.username.toLowerCase() === username.toLowerCase());
  // compare even when the user is unknown, so timing doesn't reveal which names exist
  const ok = same(password, account?.password ?? "\u0000no-such-user") && !!account;
  if (!ok || !account) return { error: "Нэвтрэх нэр эсвэл нууц үг буруу байна." };

  await createSession({ username: account.username, name: account.name, role: account.role, org: account.org });

  const home = account.role === "partner" ? "/console" : "/admin";
  // a partner who was heading for /admin still lands in their own window
  redirect(next && !(account.role === "partner" && next.startsWith("/admin")) ? next : home);
}

export async function signOut() {
  await deleteSession();
  redirect("/");
}
