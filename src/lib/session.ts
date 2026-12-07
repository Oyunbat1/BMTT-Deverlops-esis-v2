import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Role } from "./roles";

/*
 * A small signed-cookie session: base64url(JSON) + "." + HMAC-SHA256.
 * The cookie is httpOnly, so page scripts never see it. Set AUTH_SECRET
 * (32+ characters) in .env.local; production refuses to run without it.
 */

export type { Role };
export type SessionUser = { username: string; name: string; role: Role; org?: string };
type Payload = SessionUser & { exp: number };

const COOKIE = "esis_session";
const MAX_AGE = 60 * 60 * 8; // one working day

const g = globalThis as { __esisDevSecret?: Buffer };
function secret(): Buffer {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return Buffer.from(s);
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET (32+ characters) is required in production");
  // development only: a random key per server process, so a restart signs everyone out
  return (g.__esisDevSecret ??= randomBytes(32));
}

const mac = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

function seal(p: Payload) {
  const body = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${body}.${mac(body)}`;
}

function unseal(token: string): Payload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const want = Buffer.from(mac(body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as Payload;
    return p.exp > Date.now() ? p : null;
  } catch {
    return null;
  }
}

/** The signed-in user, or null. Reads the request cookie, so call it behind <Suspense>. */
export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  // expiry reads the clock: mark this as request-time work for cacheComponents
  await connection();
  const p = unseal(token);
  return p ? { username: p.username, name: p.name, role: p.role, org: p.org } : null;
}

export async function createSession(user: SessionUser) {
  (await cookies()).set(COOKIE, seal({ ...user, exp: Date.now() + MAX_AGE * 1000 }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

/** Any signed-in user; otherwise off to /signin and back here afterwards. */
export async function requireUser(next: string): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return user;
}

/** Admin or editor. Partners are sent to their own window. */
export async function requireStaff(next: string): Promise<SessionUser> {
  const user = await requireUser(next);
  if (user.role === "partner") redirect("/console");
  return user;
}
