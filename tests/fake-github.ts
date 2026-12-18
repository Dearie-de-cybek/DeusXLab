/** A small in-memory stand-in for the parts of the GitHub REST API the store uses. */
import { createHash } from "node:crypto";

type Tree = Record<string, string>;
type Commit = { tree: Tree; parents: string[]; message: string };

const sha = (s: string | Buffer) => createHash("sha1").update(s).digest("hex");
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

export function fakeGitHub(initial: Record<string, string>) {
  const blobs = new Map<string, Buffer>();
  const trees = new Map<string, Tree>();
  const commits = new Map<string, Commit>();
  const refs = new Map<string, string>();
  const calls: { method: string; path: string; body?: string }[] = [];
  let n = 0;

  const blob = (b: Buffer) => {
    const id = sha(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b]));
    blobs.set(id, b);
    return id;
  };
  const treeId = (t: Tree) => {
    const id = sha(JSON.stringify(Object.entries(t).sort()));
    trees.set(id, t);
    return id;
  };
  const commit = (tree: Tree, parents: string[], message: string) => {
    const id = sha(`${n++}${message}`);
    treeId(tree);
    commits.set(id, { tree, parents, message });
    return id;
  };
  const ancestors = (id: string): string[] => {
    const seen = new Set<string>();
    const queue = [id];
    while (queue.length) {
      const c = queue.shift()!;
      if (seen.has(c)) continue;
      seen.add(c);
      queue.push(...commits.get(c)!.parents);
    }
    return [...seen];
  };
  const tip = (ref: string) => refs.get(ref) ?? ref;
  const mergeBase = (a: string, b: string) => {
    const other = new Set(ancestors(b));
    return ancestors(a).find((c) => other.has(c))!;
  };
  const diff = (from: Tree, to: Tree) => [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((p) => from[p] !== to[p]);

  refs.set("main", commit(Object.fromEntries(Object.entries(initial).map(([p, v]) => [p, blob(Buffer.from(v))])), [], "initial"));

  const fetcher = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const path = url.pathname.replace("/repos/o/r", "");
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body: init.body ? String(init.body) : undefined });
    let m: RegExpExecArray | null;

    if ((m = /^\/git\/ref\/heads\/(.+)$/.exec(path))) return refs.has(m[1]) ? reply({ object: { sha: refs.get(m[1]) } }) : reply({}, 404);
    if (path === "/git/refs") {
      refs.set(body.ref.replace("refs/heads/", ""), body.sha);
      return reply({}, 201);
    }
    if ((m = /^\/git\/refs\/heads\/(.+)$/.exec(path))) {
      if (!ancestors(body.sha).includes(refs.get(m[1])!)) return reply({}, 422);
      refs.set(m[1], body.sha);
      return reply({});
    }
    if ((m = /^\/compare\/(.+)\.\.\.(.+)$/.exec(path))) {
      const [base, head] = [tip(m[1]), tip(m[2])];
      const status = base === head ? "identical" : ancestors(head).includes(base) ? "ahead" : ancestors(base).includes(head) ? "behind" : "diverged";
      const from = commits.get(mergeBase(base, head))!.tree;
      const to = commits.get(head)!.tree;
      return reply({ status, files: diff(from, to).map((p) => ({ filename: p, status: from[p] ? "modified" : "added", patch: "@@" })) });
    }
    if (path === "/merges") {
      const [ours, theirs] = [refs.get(body.base)!, tip(body.head)];
      const root = commits.get(mergeBase(ours, theirs))!.tree;
      const [a, b] = [commits.get(ours)!.tree, commits.get(theirs)!.tree];
      const out = { ...a };
      for (const p of diff(root, b)) {
        if (a[p] !== root[p] && a[p] !== b[p]) return reply({}, 409);
        out[p] = b[p];
      }
      refs.set(body.base, commit(out, [ours, theirs], body.commit_message));
      return reply({}, 201);
    }
    if ((m = /^\/git\/commits\/(.+)$/.exec(path))) return reply({ tree: { sha: treeId(commits.get(m[1])!.tree) } });
    if (path === "/git/commits") return reply({ sha: commit(trees.get(body.tree)!, body.parents, body.message) }, 201);
    if ((m = /^\/git\/trees\/(.+)$/.exec(path))) return reply({ truncated: false, tree: Object.entries(trees.get(m[1])!).map(([p, s]) => ({ path: p, type: "blob", sha: s })) });
    if (path === "/git/trees") {
      const t = { ...trees.get(body.base_tree)! };
      for (const e of body.tree) t[e.path] = e.sha;
      return reply({ sha: treeId(t) }, 201);
    }
    if (path === "/commits") {
      const list = ancestors(refs.get(url.searchParams.get("sha")!)!);
      return reply(list.map((id) => ({ sha: id, parents: commits.get(id)!.parents.map((p) => ({ sha: p })), commit: { message: commits.get(id)!.message, author: { name: "t", date: "2026-01-01T00:00:00Z" } } })));
    }
    if ((m = /^\/contents\/(.+)$/.exec(path))) {
      if (method === "PUT") {
        const head = refs.get(body.branch)!;
        const tree = { ...commits.get(head)!.tree, [m[1]]: blob(Buffer.from(body.content, "base64")) };
        refs.set(body.branch, commit(tree, [head], body.message));
        return reply({}, 201);
      }
      const id = commits.get(tip(url.searchParams.get("ref")!))!.tree[m[1]];
      if (!id) return reply({}, 404);
      const raw = (init.headers as Record<string, string>).Accept.includes("raw");
      return raw ? new Response(new Uint8Array(blobs.get(id)!)) : reply({ sha: id });
    }
    return reply({}, 500);
  }) as typeof fetch;

  return {
    fetcher,
    calls,
    file: (branch: string, p: string) => {
      const id = commits.get(refs.get(branch)!)!.tree[p];
      return id ? blobs.get(id)!.toString("utf8") : null;
    },
    /** A commit made outside the admin, e.g. a merged pull request. */
    push(branch: string, p: string, value: string) {
      const head = refs.get(branch)!;
      refs.set(branch, commit({ ...commits.get(head)!.tree, [p]: blob(Buffer.from(value)) }, [head], `push ${p}`));
    },
    head: (branch: string) => refs.get(branch)!,
  };
}
