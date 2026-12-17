/** Single-admin auth. Password from ADMIN_PASSWORD; session is an HMAC-signed, expiring, httpOnly cookie. Server only. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const COOKIE = "dx_admin";
const TTL_MS = 1000 * 60 * 60 * 12;

const secret = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

function safeEq(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}

/** Admin is OFF unless ADMIN_ENABLED=1. Public site must not expose a shared-password panel by default. */
export const adminEnabled = () => process.env.ADMIN_ENABLED === "1";

export const adminConfigured = () => adminEnabled() && Boolean(process.env.ADMIN_PASSWORD);

export function checkPassword(input: string) {
  if (!adminEnabled()) return false;
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && safeEq(input, pw as string);
}

export async function startSession() {
  const exp = String(Date.now() + TTL_MS);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_MS / 1000,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!adminEnabled() || !secret()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !safeEq(sig, sign(exp))) return false;
  return Number(exp) > Date.now();
}

/** Call at the top of every admin page and every server action. */
export async function requireAdmin() {
  // Always per request: when ADMIN_ENABLED is unset at build time no cookie is read, and the page would be baked in as a redirect.
  await connection();
  if (!(await isAdmin())) redirect("/admin/login");
}
