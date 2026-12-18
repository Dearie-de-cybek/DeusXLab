/**
 * Content store. JSON lives in /data, so content is versioned with the repo and needs no database. Server only.
 *
 * Public pages read the files deployed with the site. The admin passes `draft` so that it reads what it last saved,
 * which on a read-only host is the draft branch on GitHub (lib/github-content.ts). Locally it is the same files.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import bundledContent from "@/data/content.json";
import bundledProjects from "@/data/projects.json";
import type { SiteContent } from "./content";
import { ContentError, githubConfig, githubContent } from "./github-content";
import { defaultProject, defaultSite, type Enquiry, type ProjectRecord, type SiteSettings } from "./schema";

const dir = () => path.join(process.cwd(), "data");

/** The GitHub store, or null when content lives on this machine's disk. */
export function githubStore() {
  const config = githubConfig(process.env);
  return config ? githubContent(config) : null;
}

async function readDisk<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(dir(), file), "utf8")) as T;
  } catch {
    return null;
  }
}

async function writeDisk(file: string, data: string | Buffer) {
  const target = path.join(dir(), file);
  await fs.mkdir(path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, target);
}

async function readJson<T>(file: string, draft: boolean): Promise<T | null> {
  const github = draft ? githubStore() : null;
  if (!github) return readDisk<T>(file);
  // Errors are thrown, not swallowed: saving on top of a failed read would overwrite real content with defaults.
  const buf = await github.read(`data/${file}`);
  return buf ? (JSON.parse(buf.toString("utf8")) as T) : null;
}

/** Writes a content file or upload. Enquiries never come through here: the repository is public. */
async function writeContent(file: string, data: Buffer, by?: string) {
  const github = githubStore();
  if (github) return github.write(`data/${file}`, data, `content: update ${file}${by ? ` (admin: ${by})` : ""}`);
  if (process.env.VERCEL) throw new ContentError("This host cannot save files. Set CONTENT_GITHUB_REPO, CONTENT_GITHUB_BRANCH and CONTENT_GITHUB_TOKEN.");
  await writeDisk(file, data);
}
const writeJson = (file: string, data: unknown, by?: string) => writeContent(file, Buffer.from(JSON.stringify(data, null, 2) + "\n"), by);

/** Merge stored values over defaults so older files keep working when fields are added. */
function merge<T extends Record<string, unknown>>(base: T, over: unknown): T {
  if (!over || typeof over !== "object" || Array.isArray(over)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    const b = base[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) ? merge(b as Record<string, unknown>, v) : v;
  }
  return out as T;
}

export async function getSite(draft = false): Promise<SiteSettings> {
  return merge(defaultSite as unknown as Record<string, unknown>, await readJson("site.json", draft)) as unknown as SiteSettings;
}
export async function saveSite(s: SiteSettings, by?: string) {
  await writeJson("site.json", s, by);
}

export async function getContent(draft = false): Promise<SiteContent> {
  return merge(bundledContent as unknown as Record<string, unknown>, await readJson("content.json", draft)) as unknown as SiteContent;
}
export async function saveContent(c: SiteContent, by?: string) {
  await writeJson("content.json", c, by);
}

const normalize = (p: Partial<ProjectRecord> & { slug: string }): ProjectRecord => {
  const out = merge({ ...defaultProject(), slug: p.slug } as unknown as Record<string, unknown>, p) as unknown as ProjectRecord;
  // Older saves kept one cover URL and a URL list; fold them into shots.
  const legacy = p as { cover?: string; gallery?: string[] };
  if (!out.shots.length && (legacy.cover || legacy.gallery?.length)) {
    out.shots = [legacy.cover, ...(legacy.gallery ?? [])].filter((s): s is string => Boolean(s)).map((src, i) => ({ id: `legacy-${i}`, src, kind: "plain" as const, caption: "", w: 1440, h: 900 }));
  }
  return out;
};

/** Every project including hidden ones. */
export async function getAllProjects(draft = false): Promise<ProjectRecord[]> {
  const stored = await readJson<ProjectRecord[]>("projects.json", draft);
  return (stored ?? (bundledProjects as unknown as ProjectRecord[])).map((p) => normalize(p));
}
export async function getProjects(): Promise<ProjectRecord[]> {
  return (await getAllProjects()).filter((p) => p.published);
}
export async function getProjectBySlug(slug: string): Promise<ProjectRecord | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}
export async function saveProjects(list: ProjectRecord[], by?: string) {
  await writeJson("projects.json", list, by);
}

export async function saveUpload(name: string, data: Buffer, by?: string) {
  await writeContent(`uploads/${name}`, data, by);
}
/** The deployed file, or (with `draft`) one that is saved but not yet published. */
export async function readUpload(name: string, draft = false): Promise<Buffer | null> {
  try {
    return await fs.readFile(path.join(dir(), "uploads", name));
  } catch {
    const github = draft ? githubStore() : null;
    return github ? github.read(`data/uploads/${name}`) : null;
  }
}

/** In production enquiries are only emailed (lib/mail.ts); visitors' details are never stored. */
export const enquiriesStored = () => process.env.NODE_ENV !== "production";

/** Newest first. Local development only. */
export async function getEnquiries(): Promise<Enquiry[]> {
  if (!enquiriesStored()) return [];
  const list = (await readDisk<Enquiry[]>("enquiries.json")) ?? [];
  return list.sort((a, b) => b.at.localeCompare(a.at));
}
export async function saveEnquiries(list: Enquiry[]) {
  if (!enquiriesStored()) throw new ContentError("Enquiries are not stored in production.");
  await writeDisk("enquiries.json", JSON.stringify(list, null, 2) + "\n");
}
