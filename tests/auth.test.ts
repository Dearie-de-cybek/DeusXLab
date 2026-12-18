import { describe, expect, it } from "vitest";
import { sendEnquiry } from "../lib/mail";
import { SESSION_TTL_MS, authConfig, createSession, githubLogin, readSession } from "../lib/session";

const env = { ADMIN_ENABLED: "1", ADMIN_GITHUB_CLIENT_ID: "id", ADMIN_GITHUB_CLIENT_SECRET: "cs", ADMIN_SESSION_SECRET: "x".repeat(32), ADMIN_GITHUB_ALLOWLIST: " Ada, @grace " };
const config = authConfig(env)!;

describe("admin sign-in", () => {
  it("fails closed when any setting is missing or weak", () => {
    for (const key of Object.keys(env)) expect(authConfig({ ...env, [key]: "" })).toBeNull();
    expect(authConfig({ ...env, ADMIN_SESSION_SECRET: "short" })).toBeNull();
    expect(authConfig({ ...env, ADMIN_GITHUB_ALLOWLIST: " , " })).toBeNull();
    expect(config.allow).toEqual(["ada", "grace"]);
  });

  it("accepts only an unexpired, untampered session for an allowed login", () => {
    const token = createSession("Ada", config, 1000);
    expect(readSession(token, config, 2000)).toBe("Ada");
    expect(readSession(token, config, 1000 + SESSION_TTL_MS)).toBeNull();
    expect(readSession(token, { ...config, allow: ["grace"] }, 2000)).toBeNull();
    expect(readSession(token, { ...config, sessionSecret: "y".repeat(32) }, 2000)).toBeNull();
    const forged = Buffer.from(JSON.stringify({ login: "grace", exp: 9e15 })).toString("base64url");
    expect(readSession(`${forged}.${token.split(".")[1]}`, config, 2000)).toBeNull();
    for (const bad of [undefined, "", "a", "a.b.c"]) expect(readSession(bad, config)).toBeNull();
  });

  it("admits a GitHub account only when it is on the list", async () => {
    const github = (login: string) =>
      (async (url: string | URL | Request) => Response.json(String(url).includes("access_token") ? { access_token: "tok" } : { login })) as typeof fetch;
    expect(await githubLogin("code", config, github("GRACE"))).toBe("GRACE");
    expect(await githubLogin("code", config, github("mallory"))).toBeNull();
  });
});

describe("enquiry email", () => {
  const e = { id: "1", at: "2026-01-01", needs: ["AI"], note: "<b>hi</b>", timing: "", name: "Ada\r\nBcc: x@y.z", company: "", channel: "email" as const, contact: "ada@example.com", bestTime: "", handled: false };
  const mail = { RESEND_API_KEY: "k", CONTACT_TO_EMAIL: "team@example.com" };

  it("sends plain text from our domain with the visitor as reply-to", async () => {
    let body: Record<string, unknown> = {};
    const fetcher = (async (_: unknown, init?: RequestInit) => {
      body = JSON.parse(String(init?.body));
      return Response.json({});
    }) as typeof fetch;
    expect(await sendEnquiry(e, mail, fetcher)).toBe(true);
    expect(body.from).toContain("<enquiries@deusxlab.com>");
    expect(body.reply_to).toBe("ada@example.com");
    expect(body.subject).not.toMatch(/[\r\n]/);
    expect(body).not.toHaveProperty("html");
  });

  it("does not send without a key or recipient, or from a foreign domain", async () => {
    const never = (async () => {
      throw new Error("should not be called");
    }) as typeof fetch;
    expect(await sendEnquiry(e, { CONTACT_TO_EMAIL: "a@b.co" }, never)).toBe(false);
    expect(await sendEnquiry(e, { RESEND_API_KEY: "k" }, never)).toBe(false);
    expect(await sendEnquiry(e, { ...mail, CONTACT_FROM_EMAIL: "x@evildeusxlab.com" }, never)).toBe(false);
  });
});
