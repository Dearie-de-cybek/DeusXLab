/** Admin auth: GitHub sign-in limited to ADMIN_GITHUB_ALLOWLIST; session is a signed, expiring, httpOnly cookie. Server only. */
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SESSION_TTL_MS, authConfig, createSession, githubLogin, readSession, safeEqual } from "./session";

const COOKIE = "dx_admin";
const STATE = "dx_oauth_state";
const cookieOptions = () => ({ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" });

/** Admin is OFF unless ADMIN_ENABLED=1. */
export const adminEnabled = () => process.env.ADMIN_ENABLED === "1";

export const adminConfigured = () => authConfig(process.env) !== null;

/** Returns the GitHub page to send the visitor to, or null when sign-in is not set up. */
export async function beginSignIn(): Promise<string | null> {
  const config = authConfig(process.env);
  if (!config) return null;
  const state = randomBytes(24).toString("base64url");
  (await cookies()).set(STATE, state, { ...cookieOptions(), path: "/api/admin/auth", maxAge: 600 });
  // No redirect_uri: GitHub uses the callback URL registered on the OAuth app.
  return `https://github.com/login/oauth/authorize?${new URLSearchParams({ client_id: config.clientId, state, allow_signup: "false" })}`;
}

export async function finishSignIn(code: string | null, state: string | null): Promise<boolean> {
  const config = authConfig(process.env);
  const jar = await cookies();
  const expected = jar.get(STATE)?.value;
  jar.delete({ name: STATE, path: "/api/admin/auth" });
  if (!config || !code || !state || !expected || !safeEqual(state, expected)) return false;
  const login = await githubLogin(code, config).catch(() => null);
  if (!login) return false;
  jar.set(COOKIE, createSession(login, config), { ...cookieOptions(), path: "/", maxAge: SESSION_TTL_MS / 1000 });
  return true;
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in GitHub login, or null. */
export async function currentAdmin(): Promise<string | null> {
  const config = authConfig(process.env);
  return config ? readSession((await cookies()).get(COOKIE)?.value, config) : null;
}

export async function isAdmin() {
  return (await currentAdmin()) !== null;
}

/** Call at the top of every admin page and every server action. Returns the login. */
export async function requireAdmin(): Promise<string> {
  // Always per request: when ADMIN_ENABLED is unset at build time no cookie is read, and the page would be baked in as a redirect.
  await connection();
  const login = await currentAdmin();
  if (!login) redirect("/admin/login");
  return login;
}
