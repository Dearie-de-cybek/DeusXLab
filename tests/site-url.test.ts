import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import robots from "../app/robots";
import { DEFAULT_SITE_URL, siteOrigin } from "../lib/seo";

describe("public site URL", () => {
  beforeEach(() => {
    for (const k of ["NEXT_PUBLIC_SITE_URL", "SITE_URL", "COOLIFY_URL", "COOLIFY_FQDN", "CONTENT_GITHUB_REPO", "CONTENT_GITHUB_BRANCH", "CONTENT_GITHUB_TOKEN"]) vi.stubEnv(k, "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "deus-x-lab-alpha.vercel.app");
    vi.stubEnv("VERCEL_URL", "deus-x-lab-alpha.vercel.app");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("is the www domain when nothing is configured, never the Vercel address", () => {
    expect(DEFAULT_SITE_URL).toBe("https://www.deusxlab.com");
    expect(siteOrigin("")).toBe(DEFAULT_SITE_URL);
  });

  it("still honours a configured address", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
    expect(siteOrigin("")).toBe("http://localhost:3000");
    expect(siteOrigin("https://example.com/")).toBe("https://example.com");
  });

  it("is what robots.txt advertises", async () => {
    const out = await robots();
    expect(out.host).toBe(DEFAULT_SITE_URL);
    expect(out.sitemap).toBe(`${DEFAULT_SITE_URL}/sitemap.xml`);
  });
});
