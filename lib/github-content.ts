/**
 * Content kept in a GitHub repository, for hosts where the disk is read-only. Server only.
 *
 * Saves are commits on a draft branch. Publishing puts the draft's data/ files on top of the live branch in one
 * commit, and rolling back is one more commit that restores older data/ files. Nothing outside data/ is ever
 * written and no ref is ever force-updated. The draft branch belongs to this module: do not push code to it.
 */
import { createHash } from "node:crypto";

const ROOT = "data/";

export type GitHubConfig = { repo: string; branch: string; draftBranch: string; token: string };
export type PendingFile = { path: string; status: string; patch: string };
export type Revision = { sha: string; message: string; date: string; author: string };

/** A problem an editor can act on. The message is safe to show in the admin. */
export class ContentError extends Error {}

/** Null when GitHub storage is not set up. A partial setup is an error, never a silent fall back to the disk. */
export function githubConfig(env: Record<string, string | undefined>): GitHubConfig | null {
  const repo = env.CONTENT_GITHUB_REPO?.trim() ?? "";
  const branch = env.CONTENT_GITHUB_BRANCH?.trim() ?? "";
  const token = env.CONTENT_GITHUB_TOKEN?.trim() ?? "";
  const draftBranch = env.CONTENT_GITHUB_DRAFT_BRANCH?.trim() || "content-draft";
  if (!repo && !branch && !token) return null;
  if (!repo || !branch || !token) throw new ContentError("Set all of CONTENT_GITHUB_REPO, CONTENT_GITHUB_BRANCH and CONTENT_GITHUB_TOKEN.");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new ContentError("CONTENT_GITHUB_REPO must look like owner/name.");
  if (draftBranch === branch) throw new ContentError("The draft branch must differ from the live branch.");
  return { repo, branch, draftBranch, token };
}

type Compare = { status: "ahead" | "behind" | "identical" | "diverged"; files?: { filename: string; status: string; patch?: string }[] };
type Tree = Map<string, string>;

const blobSha = (b: Buffer) => createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex");
const assertPath = (p: string) => {
  if (!/^data\/([a-z0-9-]+\.json|uploads\/[a-z0-9-]+\.(jpg|png|webp|avif|gif))$/.test(p)) throw new ContentError(`Not a content file: ${p}`);
};

export function githubContent(config: GitHubConfig, fetcher: typeof fetch = fetch) {
  const { repo, branch, draftBranch, token } = config;

  async function call(path: string, init: { method?: string; body?: unknown; raw?: boolean; allow?: number[] } = {}) {
    const res = await fetcher(`https://api.github.com/repos/${repo}${path}`, {
      method: init.method ?? "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: init.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "deusx-lab-admin",
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
    if (!res.ok && !init.allow?.includes(res.status)) throw new ContentError(`GitHub refused the request (${res.status} on ${init.method ?? "GET"} ${path.split("?")[0]}).`);
    return res;
  }
  const json = async <T>(path: string, init?: Parameters<typeof call>[1]) => (await (await call(path, init)).json()) as T;

  async function headOf(name: string): Promise<string | null> {
    const res = await call(`/git/ref/heads/${name}`, { allow: [404] });
    return res.status === 404 ? null : ((await res.json()) as { object: { sha: string } }).object.sha;
  }
  async function liveHead() {
    const sha = await headOf(branch);
    if (!sha) throw new ContentError(`Branch ${branch} was not found in ${repo}.`);
    return sha;
  }
  /** False when the branch moved first. */
  async function fastForward(name: string, sha: string) {
    const res = await call(`/git/refs/heads/${name}`, { method: "PATCH", body: { sha, force: false }, allow: [422] });
    return res.ok;
  }
  const compare = (base: string, head: string) => json<Compare>(`/compare/${base}...${head}`);

  /** Brings the draft up to date with the live branch. "none": there is no draft yet. */
  async function sync(): Promise<"none" | "clean" | "pending" | "conflict"> {
    if (!(await headOf(draftBranch))) return "none";
    const { status } = await compare(branch, draftBranch);
    if (status === "identical") return "clean";
    if (status === "ahead") return "pending";
    if (status === "behind") {
      await fastForward(draftBranch, await liveHead());
      return "clean";
    }
    const merged = await call("/merges", { method: "POST", body: { base: draftBranch, head: branch, commit_message: `content: bring ${draftBranch} up to date` }, allow: [409] });
    return merged.status === 409 ? "conflict" : "pending";
  }

  async function dataFiles(commit: string): Promise<{ tree: string; files: Tree }> {
    const { tree } = await json<{ tree: { sha: string } }>(`/git/commits/${commit}`);
    const all = await json<{ tree: { path: string; type: string; sha: string }[]; truncated: boolean }>(`/git/trees/${tree.sha}?recursive=1`);
    if (all.truncated) throw new ContentError("The repository is too large to publish through the admin.");
    return { tree: tree.sha, files: new Map(all.tree.filter((e) => e.type === "blob" && e.path.startsWith(ROOT)).map((e) => [e.path, e.sha])) };
  }

  async function commit(message: string, baseTree: string, changes: [string, string][], parents: string[]) {
    let tree = baseTree;
    if (changes.length) {
      const entries = changes.map(([path, sha]) => ({ path, mode: "100644", type: "blob", sha }));
      tree = (await json<{ sha: string }>("/git/trees", { method: "POST", body: { base_tree: baseTree, tree: entries } })).sha;
    }
    return (await json<{ sha: string }>("/git/commits", { method: "POST", body: { message, tree, parents } })).sha;
  }

  /** Files in `from` that differ from `to`. Files are only ever added or changed, never removed. */
  const changed = (from: Tree, to: Tree) => [...from].filter(([path, sha]) => to.get(path) !== sha);

  /**
   * States the live branch has actually been in: now, each publish or rollback, and what preceded each of those.
   * Only first parents are followed, so the saves inside a published draft are not offered as versions.
   */
  async function history(): Promise<Revision[]> {
    type Item = { sha: string; parents: { sha: string }[]; commit: { message: string; author: { name: string; date: string } } };
    const list = await json<Item[]>(`/commits?sha=${branch}&per_page=100`);
    const bySha = new Map(list.map((c) => [c.sha, c]));
    const chain: Item[] = [];
    for (let c: Item | undefined = list[0]; c; c = bySha.get(c.parents[0]?.sha)) chain.push(c);
    const ours = (c: Item | undefined) => Boolean(c && /^content: (publish|roll back)/.test(c.commit.message));
    return chain
      .filter((c, i) => i === 0 || ours(c) || ours(chain[i - 1]))
      .slice(0, 20)
      .map((c) => ({ sha: c.sha, message: c.commit.message.split("\n")[0], date: c.commit.author.date, author: c.commit.author.name }));
  }

  return {
    config,
    history,

    /** The newest saved version of a file, published or not. Null when it does not exist. */
    async read(path: string): Promise<Buffer | null> {
      assertPath(path);
      const ref = (await sync()) === "none" ? branch : draftBranch;
      const res = await call(`/contents/${path}?ref=${ref}`, { raw: true, allow: [404] });
      return res.status === 404 ? null : Buffer.from(await res.arrayBuffer());
    },

    async write(path: string, data: Buffer, message: string) {
      assertPath(path);
      if ((await sync()) === "none") await call("/git/refs", { method: "POST", body: { ref: `refs/heads/${draftBranch}`, sha: await liveHead() } });
      const current = await call(`/contents/${path}?ref=${draftBranch}`, { allow: [404] });
      const sha = current.status === 404 ? undefined : ((await current.json()) as { sha: string }).sha;
      if (sha === blobSha(data)) return;
      await call(`/contents/${path}`, { method: "PUT", body: { message, branch: draftBranch, sha, content: data.toString("base64") } });
    },

    async pending(): Promise<{ conflict: boolean; files: PendingFile[] }> {
      const state = await sync();
      if (state === "none" || state === "clean") return { conflict: false, files: [] };
      const { files = [] } = await compare(branch, draftBranch);
      return {
        conflict: state === "conflict",
        files: files.filter((f) => f.filename.startsWith(ROOT)).map((f) => ({ path: f.filename, status: f.status, patch: f.patch ?? "" })),
      };
    },

    async publish(message: string) {
      const state = await sync();
      if (state === "conflict") throw new ContentError("The live site changed the same lines as your draft. Discard the draft and make the changes again.");
      if (state !== "pending") throw new ContentError("There is nothing to publish.");
      const [live, draft] = [await liveHead(), await headOf(draftBranch)];
      if (!draft) throw new ContentError("There is nothing to publish.");
      const diff = await compare(live, draft);
      if (diff.status !== "ahead") throw new ContentError("The live branch moved while publishing. Please try again.");
      if (diff.files?.some((f) => !f.filename.startsWith(ROOT))) throw new ContentError(`${draftBranch} holds changes outside data/. Publish those through a pull request.`);
      const [from, to] = [await dataFiles(draft), await dataFiles(live)];
      // A hand edit or an automatic merge must not put a broken file on the live site.
      for (const [path] of changed(from.files, to.files)) {
        if (!path.endsWith(".json")) continue;
        const res = await call(`/contents/${path}?ref=${draft}`, { raw: true });
        try {
          JSON.parse(await res.text());
        } catch {
          throw new ContentError(`${path} is not valid JSON. Discard the draft and make the changes again.`);
        }
      }
      // The draft head is a second parent, so the draft branch can simply fast-forward onto the published commit.
      const sha = await commit(message, to.tree, changed(from.files, to.files), [live, draft]);
      if (!(await fastForward(branch, sha))) throw new ContentError("The live branch moved or is protected, so nothing was published.");
      await fastForward(draftBranch, sha);
    },

    /** Drops unpublished changes by committing the live files on top of the draft. */
    async discard(message: string) {
      const draft = await headOf(draftBranch);
      if (!draft) return;
      const live = await liveHead();
      const { tree } = await dataFiles(live);
      const sha = await commit(message, tree, [], [draft, live]);
      if (!(await fastForward(draftBranch, sha))) throw new ContentError("The draft changed while discarding. Please try again.");
    },

    /** Restores the data/*.json files of an earlier published commit. Uploads are kept: they are never edited. */
    async rollback(revision: string, message: string) {
      if (!(await history()).some((r) => r.sha === revision)) throw new ContentError("That version is not in the recent history.");
      const live = await liveHead();
      const [then, now] = [await dataFiles(revision), await dataFiles(live)];
      const changes = changed(then.files, now.files).filter(([path]) => path.endsWith(".json"));
      if (!changes.length) throw new ContentError("The site already matches that version.");
      const sha = await commit(message, now.tree, changes, [live]);
      if (!(await fastForward(branch, sha))) throw new ContentError("The live branch moved or is protected, so nothing was rolled back.");
    },
  };
}
