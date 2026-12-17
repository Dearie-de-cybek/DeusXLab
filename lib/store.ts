/**
 * File-backed CRM store. JSON lives in /data, so content is versioned with the repo and needs no database.
 * Server only. On a read-only host (e.g. Vercel serverless) swap `readJson`/`writeJson` for KV/DB; callers do not change.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { projects as seedProjects } from "./content";
import { defaultProject, defaultSite, type Enquiry, type ProjectRecord, type SiteSettings } from "./schema";

const DIR = path.join(process.cwd(), "data");

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, file), "utf8")) as T;
  } catch {
    return null;
  }
}

async function writeJson(file: string, data: unknown) {
  await fs.mkdir(DIR, { recursive: true });
  const target = path.join(DIR, file);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  await fs.rename(tmp, target);
}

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

export async function getSite(): Promise<SiteSettings> {
  return merge(defaultSite as unknown as Record<string, unknown>, await readJson("site.json")) as unknown as SiteSettings;
}
export async function saveSite(s: SiteSettings) {
  await writeJson("site.json", s);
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

/** Every project including hidden ones. Seeds from lib/content.ts until the first save. */
export async function getAllProjects(): Promise<ProjectRecord[]> {
  const stored = await readJson<ProjectRecord[]>("projects.json");
  const list = stored ?? seedProjects.map((p) => ({ ...p, published: true }));
  return list.map((p) => normalize(p));
}
export async function getProjects(): Promise<ProjectRecord[]> {
  return (await getAllProjects()).filter((p) => p.published);
}
export async function getProjectBySlug(slug: string): Promise<ProjectRecord | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}
export async function saveProjects(list: ProjectRecord[]) {
  await writeJson("projects.json", list);
}

/** Newest first. */
export async function getEnquiries(): Promise<Enquiry[]> {
  const list = (await readJson<Enquiry[]>("enquiries.json")) ?? [];
  return list.sort((a, b) => b.at.localeCompare(a.at));
}
export async function saveEnquiries(list: Enquiry[]) {
  await writeJson("enquiries.json", list);
}
