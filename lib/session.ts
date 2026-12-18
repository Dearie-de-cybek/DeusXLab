/** Admin sign-in rules, free of Next imports so they can be tested. Every check fails closed. */
import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_MS = 1000 * 60 * 60 * 12;
const MIN_SECRET = 32;

export type AuthConfig = { clientId: string; clientSecret: string; sessionSecret: string; allow: string[] };

export const parseAllowlist = (raw: string | undefined) =>
  (raw ?? "")
    .split(",")
    .map((s) => s.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);

/** Null unless the admin is switched on and every sign-in setting is present. */
export function authConfig(env: Record<string, string | undefined>): AuthConfig | null {
  if (env.ADMIN_ENABLED !== "1") return null;
  const clientId = env.ADMIN_GITHUB_CLIENT_ID ?? "";
  const clientSecret = env.ADMIN_GITHUB_CLIENT_SECRET ?? "";
  const sessionSecret = env.ADMIN_SESSION_SECRET ?? "";
  const allow = parseAllowlist(env.ADMIN_GITHUB_ALLOWLIST);
  if (!clientId || !clientSecret || sessionSecret.length < MIN_SECRET || !allow.length) return null;
  return { clientId, clientSecret, sessionSecret, allow };
}

export function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}

const sign = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

export function createSession(login: string, config: AuthConfig, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ login, exp: now + SESSION_TTL_MS })).toString("base64url");
  return `${body}.${sign(body, config.sessionSecret)}`;
}

/** The signed-in login, or null. The allowlist is re-checked so removing someone ends their session. */
export function readSession(token: string | undefined, config: AuthConfig, now = Date.now()): string | null {
  const [body, sig, extra] = (token ?? "").split(".");
  if (!body || !sig || extra !== undefined || !safeEqual(sig, sign(body, config.sessionSecret))) return null;
  try {
    const { login, exp } = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { login?: unknown; exp?: unknown };
    if (typeof login !== "string" || typeof exp !== "number" || exp <= now) return null;
    return config.allow.includes(login.toLowerCase()) ? login : null;
  } catch {
    return null;
  }
}

/** Trades the OAuth code for the user's login. The GitHub token is used once and dropped. */
export async function githubLogin(code: string, config: AuthConfig, fetcher: typeof fetch = fetch): Promise<string | null> {
  const res = await fetcher("https://github.com/login/oauth/access_token", {
    method: "POST",
    cache: "no-store",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code }),
  });
  const { access_token } = (await res.json()) as { access_token?: string };
  if (!res.ok || !access_token) return null;
  const me = await fetcher("https://api.github.com/user", {
    cache: "no-store",
    headers: { Authorization: `Bearer ${access_token}`, Accept: "application/vnd.github+json", "User-Agent": "deusx-lab-admin" },
  });
  const { login } = (await me.json()) as { login?: string };
  return me.ok && login && config.allow.includes(login.toLowerCase()) ? login : null;
}
