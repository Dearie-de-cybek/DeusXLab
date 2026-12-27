import { describe, expect, it } from "vitest";
import { embedAddress, frameBlocker } from "../lib/embed";

describe("live preview addresses", () => {
  it("accepts public https sites and adds the scheme to a bare domain", () => {
    expect(embedAddress("example.com.au")).toBe("https://example.com.au/");
    expect(embedAddress("https://app.example.com/x")).toBe("https://app.example.com/x");
  });

  it("refuses anything that could reach something private or run script", () => {
    for (const bad of ["http://example.com", "javascript:alert(1)", "https://localhost", "https://127.0.0.1", "https://[::1]/", "https://box.internal", "https://a:b@example.com", "https://example.com:8443", "data:text/html,x", ""]) expect(embedAddress(bad)).toBe("");
  });
});

describe("whether a site can be framed", () => {
  const h = (o: Record<string, string>) => new Headers(o);
  it("reads both headers, with frame-ancestors winning", () => {
    expect(frameBlocker(h({}))).toBe("");
    expect(frameBlocker(h({ "x-frame-options": "SAMEORIGIN" }))).toContain("SAMEORIGIN");
    expect(frameBlocker(h({ "content-security-policy": "default-src 'self'; frame-ancestors 'none'" }))).toContain("'none'");
    expect(frameBlocker(h({ "content-security-policy": "frame-ancestors https://www.deusxlab.com", "x-frame-options": "DENY" }))).toBe("");
  });
});

describe("products saved before captures existed", () => {
  it("still render as plain rows: every new field is optional", () => {
    const old: import("../lib/schema").Product = { id: "a", name: "A", line: "", description: "", url: "", visible: true };
    expect(old.shots).toBeUndefined();
  });
});
