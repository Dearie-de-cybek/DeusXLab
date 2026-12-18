import { afterEach, describe, expect, it, vi } from "vitest";
import { submitEnquiry } from "../app/(site)/contact/actions";
import * as store from "../lib/store";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

const input = { needs: ["AI"], note: "Hello", timing: "", name: "Ada", company: "", channel: "email" as const, contact: "ada@example.com", bestTime: "" };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("contact form", () => {
  it("emails in production and never stores, then rate limits", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const save = vi.spyOn(store, "saveEnquiries");

    vi.stubEnv("RESEND_API_KEY", "");
    expect(await submitEnquiry(input)).toMatchObject({ ok: false });

    vi.stubEnv("RESEND_API_KEY", "k");
    vi.stubEnv("CONTACT_TO_EMAIL", "team@example.com");
    const send = vi.fn(async () => Response.json({}));
    vi.stubGlobal("fetch", send);
    expect(await submitEnquiry(input)).toEqual({ ok: true });
    expect(await submitEnquiry({ ...input, website: "spam" })).toEqual({ ok: true });
    expect(send).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();

    for (let i = 0; i < 3; i++) await submitEnquiry(input);
    expect(await submitEnquiry(input)).toMatchObject({ ok: false, error: expect.stringMatching(/short time/) });
  });
});
