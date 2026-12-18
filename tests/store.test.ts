import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { githubConfig, githubContent } from "../lib/github-content";
import { getAllProjects, getContent, getSite, saveContent, saveEnquiries, saveSite } from "../lib/store";
import { fakeGitHub } from "./fake-github";

const config = { repo: "o/r", branch: "main", draftBranch: "content-draft", token: "t" };
const site = (v: string) => JSON.stringify({ identity: { name: v } });
const enquiry = { id: "1", at: "2026-01-01", needs: [], note: "", timing: "", name: "Ada", company: "", channel: "email" as const, contact: "ada@example.com", bestTime: "", handled: false };

let dir = "";
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "dx-store-"));
  vi.spyOn(process, "cwd").mockReturnValue(dir);
  for (const k of ["CONTENT_GITHUB_REPO", "CONTENT_GITHUB_BRANCH", "CONTENT_GITHUB_TOKEN", "CONTENT_GITHUB_DRAFT_BRANCH", "VERCEL"]) vi.stubEnv(k, "");
});
afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  await fs.rm(dir, { recursive: true, force: true });
});

describe("local files", () => {
  it("serves the bundled seed, then round-trips a save", async () => {
    expect((await getAllProjects()).length).toBeGreaterThan(0);
    const content = await getContent();
    expect(content.capabilities).toHaveLength(8);
    expect(content.stages).toHaveLength(6);
    await saveContent({ ...content, statements: ["Changed."] });
    expect((await getContent()).statements).toEqual(["Changed."]);
  });

  it("refuses to save on Vercel without GitHub settings", async () => {
    vi.stubEnv("VERCEL", "1");
    await expect(saveSite(await getSite())).rejects.toThrow(/cannot save/);
  });

  it("never stores enquiries in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(saveEnquiries([enquiry])).rejects.toThrow(/not stored/);
    await expect(fs.readdir(path.join(dir, "data"))).rejects.toThrow();
  });
});

describe("GitHub settings", () => {
  it("is off when unset and an error when partial or unsafe", () => {
    expect(githubConfig({})).toBeNull();
    expect(() => githubConfig({ CONTENT_GITHUB_REPO: "o/r" })).toThrow(/all of/);
    expect(() => githubConfig({ CONTENT_GITHUB_REPO: "o/r", CONTENT_GITHUB_BRANCH: "content-draft", CONTENT_GITHUB_TOKEN: "t" })).toThrow(/differ/);
  });

  it("keeps saves as drafts that only the admin reads, and never sends enquiries", async () => {
    const gh = fakeGitHub({ "data/site.json": site("live") });
    vi.stubGlobal("fetch", gh.fetcher);
    vi.stubEnv("CONTENT_GITHUB_REPO", "o/r");
    vi.stubEnv("CONTENT_GITHUB_BRANCH", "main");
    vi.stubEnv("CONTENT_GITHUB_TOKEN", "t");

    const next = await getSite(true);
    await saveSite({ ...next, identity: { ...next.identity, name: "draft" } });
    expect((await getSite(true)).identity.name).toBe("draft");
    expect(gh.file("main", "data/site.json")).toBe(site("live"));

    await saveEnquiries([enquiry]);
    expect(JSON.stringify(gh.calls)).not.toContain("ada@example.com");
    expect(gh.file("content-draft", "data/enquiries.json")).toBeNull();
  });
});

describe("publish, discard and roll back", () => {
  const setup = () => {
    const gh = fakeGitHub({ "data/site.json": "1", "app.ts": "code" });
    return { gh, store: githubContent(config, gh.fetcher) };
  };
  const save = (store: ReturnType<typeof githubContent>, v: string, file = "data/site.json") => store.write(file, Buffer.from(v), "save");

  it("previews then publishes a draft, keeping newer code commits, and can roll back", async () => {
    const { gh, store } = setup();
    await save(store, "2");
    gh.push("main", "app.ts", "new code");
    expect((await store.pending()).files.map((f) => f.path)).toEqual(["data/site.json"]);

    await store.publish("content: publish");
    expect(gh.file("main", "data/site.json")).toBe("2");
    expect(gh.file("main", "app.ts")).toBe("new code");
    expect((await store.pending()).files).toEqual([]);

    // The draft's own save commits are not versions of the live site.
    const versions = await store.history();
    expect(versions.map((v) => v.message)).toEqual(["content: publish", "push app.ts"]);
    await store.rollback(versions[1].sha, "content: roll back");
    expect(gh.file("main", "data/site.json")).toBe("1");
    expect(gh.file("main", "app.ts")).toBe("new code");
    expect((await store.read("data/site.json"))?.toString()).toBe("1");
  });

  it("refuses a conflicting publish until the draft is discarded", async () => {
    const { gh, store } = setup();
    await save(store, "2");
    gh.push("main", "data/site.json", "3");
    expect((await store.pending()).conflict).toBe(true);
    await expect(store.publish("publish")).rejects.toThrow(/same lines/);
    expect(gh.file("main", "data/site.json")).toBe("3");

    await store.discard("discard");
    expect((await store.read("data/site.json"))?.toString()).toBe("3");
  });

  it("will not publish broken JSON or write outside data/", async () => {
    const { gh, store } = setup();
    await save(store, "{not json");
    await expect(store.publish("publish")).rejects.toThrow(/not valid JSON/);
    expect(gh.file("main", "data/site.json")).toBe("1");
    for (const bad of ["app.ts", "data/../app.ts", "data/enquiries/x.json"]) await expect(save(store, "x", bad)).rejects.toThrow(/Not a content file/);
  });
});
