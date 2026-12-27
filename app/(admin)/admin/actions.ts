"use server";
import { FONT_IDS, LAYOUTS, type FontId } from "@/lib/content";
import { revalidatePath } from "next/cache";
import { embedAddress, frameBlocker } from "@/lib/embed";
import { redirect } from "next/navigation";
import { endSession, requireAdmin } from "@/lib/auth";
import type { SiteContent } from "@/lib/content";
import { ContentError } from "@/lib/github-content";
import { normalizeSiteUrl } from "@/lib/seo";
import { getAllProjects, getContent, getEnquiries, githubStore, saveContent, saveEnquiries, saveProjects, saveSite } from "@/lib/store";
import type { ProjectRecord, SiteSettings } from "@/lib/schema";

type Result = { ok: true } | { ok: false; error: string };

/** Allows relative paths, anchors, http(s), mailto and tel. Any other scheme (javascript:, data:) is dropped. Bare domains get https. */
const cleanHref = (v: string) => {
  const s = (v ?? "").trim();
  if (!s) return "";
  if (/^(\/|#|https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[a-z0-9.-]+:\d+(\/|$)/i.test(s)) return "";
  return `https://${s}`;
};
const str = (v: unknown, max = 600) => String(v ?? "").slice(0, max).trim();
const list = (v: unknown, max = 40) => (Array.isArray(v) ? v.map((x) => str(x, 400)).filter(Boolean).slice(0, max) : []);
const color = (v: unknown, fb: string) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v) : fb);

const cleanPalette = (v: ProjectRecord["palette"]) => ({ bg: color(v.bg, "#14110f"), fg: color(v.fg, "#f3ece1"), accent: color(v.accent, "#f9b11f"), accent2: color(v.accent2, "#e62091") });

const cleanShots = (v: unknown) =>
  (Array.isArray(v) ? (v as ProjectRecord["shots"]) : [])
    .slice(0, 16)
    .map((s) => {
      const kind = (["desktop", "phone", "plain"] as const).includes(s.kind) ? s.kind : "plain";
      const dim = (n: unknown, fb: number) => (Number.isFinite(Number(n)) && Number(n) > 0 && Number(n) < 10000 ? Math.round(Number(n)) : fb);
      return { id: str(s.id, 60) || `s${Math.random().toString(36).slice(2, 8)}`, src: cleanHref(s.src), kind, caption: str(s.caption, 120), w: dim(s.w, kind === "phone" ? 640 : 1440), h: dim(s.h, kind === "phone" ? 1385 : 900) };
    })
    .filter((s) => s.src);

/** Turns a storage failure into a message for the editor instead of a crashed page. */
async function attempt(work: () => Promise<Result>): Promise<Result> {
  try {
    return await work();
  } catch (e) {
    console.error(e);
    return { ok: false, error: e instanceof ContentError ? e.message : "Could not save. Please try again." };
  }
}

function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  revalidatePath("/manifest.webmanifest");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function saveSiteAction(input: SiteSettings): Promise<Result> {
  const by = await requireAdmin();
  const s = input;
  const clean: SiteSettings = {
    products: s.products.slice(0, 12).map((x) => ({ id: x.id, name: str(x.name, 60), line: str(x.line, 160), description: str(x.description, 600), url: cleanHref(x.url), visible: Boolean(x.visible), logo: x.logo ? cleanHref(x.logo) : "", palette: x.palette ? cleanPalette(x.palette) : undefined, fonts: { display: font(x.fonts?.display), body: font(x.fonts?.body) }, layout: LAYOUTS.find((l) => l === x.layout) ?? "trio", shots: cleanShots(x.shots) })).filter((x) => x.name),
    careers: {
      email: str(s.careers.email, 120),
      roles: s.careers.roles.slice(0, 20).map((x) => ({ id: x.id, title: str(x.title, 80), type: str(x.type, 40), location: str(x.location, 80), description: str(x.description, 1200), visible: Boolean(x.visible) })).filter((x) => x.title),
    },
    identity: {
      name: str(s.identity.name, 80) || "DeusX Lab",
      tagline: str(s.identity.tagline, 200),
      contactEmail: str(s.identity.contactEmail, 120),
      phone: str(s.identity.phone, 40),
      location: str(s.identity.location, 120),
    },
    seo: {
      url: normalizeSiteUrl(str(s.seo.url, 200)),
      titleTemplate: str(s.seo.titleTemplate, 120) || "%s",
      defaultTitle: str(s.seo.defaultTitle, 120),
      description: str(s.seo.description, 320),
      ogImage: cleanHref(s.seo.ogImage),
      twitterHandle: str(s.seo.twitterHandle, 40),
      themeColor: color(s.seo.themeColor, "#14110f"),
      indexable: Boolean(s.seo.indexable),
    },
    pages: {
      home: { title: str(s.pages.home.title, 120), description: str(s.pages.home.description, 320), ogImage: cleanHref(s.pages.home.ogImage) },
      work: { title: str(s.pages.work.title, 120), description: str(s.pages.work.description, 320), ogImage: cleanHref(s.pages.work.ogImage) },
    },
    nav: s.nav.slice(0, 12).map((n) => ({ id: n.id, label: str(n.label, 40), href: cleanHref(n.href), transition: Boolean(n.transition), visible: Boolean(n.visible) })).filter((n) => n.label && n.href),
    footer: {
      blurb: str(s.footer.blurb, 200),
      legal: str(s.footer.legal, 120),
      showEmail: Boolean(s.footer.showEmail),
      columns: s.footer.columns.slice(0, 4).map((c) => ({
        id: c.id,
        title: str(c.title, 40),
        links: c.links.slice(0, 12).map((l) => ({ id: l.id, label: str(l.label, 40), href: cleanHref(l.href) })).filter((l) => l.label && l.href),
      })),
    },
    social: s.social.slice(0, 12).map((x) => ({ id: x.id, platform: x.platform, label: str(x.label, 40), url: cleanHref(x.url), visible: Boolean(x.visible) })).filter((x) => x.url),
  };
  return attempt(async () => {
    await saveSite(clean, by);
    revalidateSite();
    return { ok: true };
  });
}

export async function saveContentAction(input: SiteContent): Promise<Result> {
  const by = await requireAdmin();
  return attempt(async () => {
    const current = await getContent(true);
    // Capabilities and stages are edited, never added, removed or reordered: the figures are tied to their position.
    const capabilities = current.capabilities.map((c) => {
      const x = input.capabilities.find((i) => i.id === c.id) ?? c;
      return { id: c.id, name: str(x.name, 80) || c.name, short: str(x.short, 40) || c.short, covers: list(x.covers, 8), line: str(x.line, 400), color: color(x.color, c.color), ink: color(x.ink, c.ink) };
    });
    const stages = current.stages.map((m) => {
      const x = input.stages.find((i) => i.n === m.n) ?? m;
      return { n: m.n, name: str(x.name, 40) || m.name, line: str(x.line, 300) };
    });
    await saveContent(
      {
        hero: { headline: current.hero.headline.map((l, i) => str(input.hero.headline[i], 60) || l), copy: str(input.hero.copy, 300), cue: str(input.hero.cue, 30) },
        possibility: {
          kicker: str(input.possibility.kicker, 40),
          title: str(input.possibility.title, 60),
          lines: list(input.possibility.lines, 3),
          sub: str(input.possibility.sub, 300),
        },
        creation: { kicker: str(input.creation.kicker, 40), title: str(input.creation.title, 60) },
        method: { kicker: str(input.method.kicker, 40) },
        partnership: { kicker: str(input.partnership.kicker, 40), headline: str(input.partnership.headline, 80), aboutLabel: str(input.partnership.aboutLabel, 30) },
        statements: list(input.statements, 6),
        capabilities,
        stages,
      },
      by,
    );
    revalidateSite();
    return { ok: true };
  });
}

/** Publish, discard and roll back exist only when content is stored on GitHub. */
async function onGitHub(work: (github: NonNullable<ReturnType<typeof githubStore>>) => Promise<void>): Promise<Result> {
  return attempt(async () => {
    const github = githubStore();
    if (!github) return { ok: false, error: "Content is stored on this machine: saves are already live." };
    await work(github);
    revalidatePath("/admin", "layout");
    return { ok: true };
  });
}

export async function publishAction(): Promise<Result> {
  const by = await requireAdmin();
  return onGitHub((g) => g.publish(`content: publish (admin: ${by})`));
}

export async function discardAction(): Promise<Result> {
  const by = await requireAdmin();
  return onGitHub((g) => g.discard(`content: discard draft (admin: ${by})`));
}

export async function rollbackAction(sha: string): Promise<Result> {
  const by = await requireAdmin();
  if (!/^[0-9a-f]{40}$/.test(sha)) return { ok: false, error: "Unknown version." };
  return onGitHub((g) => g.rollback(sha, `content: roll back to ${sha.slice(0, 7)} (admin: ${by})`));
}

const font = (v: unknown): FontId | "" => (FONT_IDS.includes(v as FontId) ? (v as FontId) : "");
const slugOk = (v: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);

/** Asks the site itself whether it may be shown inside a project page. */
export async function checkEmbedAction(address: string): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  let url = embedAddress(address);
  if (!url) return { ok: false, message: "Use a public https address." };
  try {
    for (let hop = 0; hop < 4; hop++) {
      const res = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(8000) });
      const to = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
      if (to) {
        // every hop is checked again, so a redirect cannot lead somewhere private
        url = embedAddress(new URL(to, url).href);
        if (!url) return { ok: false, message: "It redirects to an address that cannot be used." };
        continue;
      }
      if (!res.ok) return { ok: false, message: `The site answered ${res.status}.` };
      const blocker = frameBlocker(res.headers);
      return blocker ? { ok: false, message: `Cannot be embedded. ${blocker}` } : { ok: true, message: "This site can be embedded." };
    }
    return { ok: false, message: "Too many redirects." };
  } catch {
    return { ok: false, message: "The site did not answer." };
  }
}

export async function saveProjectAction(input: ProjectRecord, originalSlug: string | null): Promise<Result> {
  const by = await requireAdmin();
  const slug = str(input.slug, 80).toLowerCase();
  if (!slugOk(slug)) return { ok: false, error: "Slug: lowercase letters, numbers and hyphens only." };
  if (!str(input.title)) return { ok: false, error: "Title is required." };

  const p: ProjectRecord = {
    slug,
    title: str(input.title, 120),
    client: str(input.client, 160),
    kind: (["Website", "Website + CMS", "Mobile app", "Platform"] as const).includes(input.kind) ? input.kind : "Website",
    tags: list(input.tags, 8),
    tagline: str(input.tagline, 240),
    palette: cleanPalette(input.palette),
    logo: input.logo ? cleanHref(input.logo) : "",
    embed: embedAddress(input.embed),
    fonts: { display: font(input.fonts?.display), body: font(input.fonts?.body) },
    art: (["horizon", "graticule", "facade", "wave", "route", "contour"] as const).includes(input.art) ? input.art : "graticule",
    links: { ...(input.links.live ? { live: cleanHref(input.links.live) } : {}), ...(input.links.play ? { play: cleanHref(input.links.play) } : {}) },
    credit: { label: str(input.credit.label, 160), confirmed: Boolean(input.credit.confirmed) },
    observed: list(input.observed),
    design: list(input.design),
    engineering: list(input.engineering),
    industry: str(input.industry, 60),
    overview: str(input.overview, 800),
    layout: LAYOUTS.includes(input.layout) ? input.layout : "landscape",
    stack: list(input.stack, 16),
    shots: cleanShots(input.shots),
    hasRealVisuals: Boolean(input.hasRealVisuals) || (Array.isArray(input.shots) && input.shots.length > 0),
    published: Boolean(input.published),
    problem: str(input.problem, 2000),
    strategy: str(input.strategy, 2000),
    outcome: str(input.outcome, 2000),
    outcomeSource: str(input.outcomeSource, 300),
    seo: { title: str(input.seo.title, 120), description: str(input.seo.description, 320), ogImage: cleanHref(input.seo.ogImage) },
  };
  return attempt(async () => {
    const all = await getAllProjects(true);
    if (slug !== originalSlug && all.some((x) => x.slug === slug)) return { ok: false, error: `Slug "${slug}" is already used.` };
    const idx = originalSlug ? all.findIndex((x) => x.slug === originalSlug) : -1;
    if (idx >= 0) all[idx] = p;
    else all.push(p);
    await saveProjects(all, by);
    revalidateSite();
    return { ok: true };
  });
}

export async function saveProjectOrder(order: { slug: string; published: boolean }[]): Promise<Result> {
  const by = await requireAdmin();
  return attempt(async () => {
    const all = await getAllProjects(true);
    const next = order.map((o) => all.find((p) => p.slug === o.slug)).filter((p): p is ProjectRecord => Boolean(p));
    const flags = new Map(order.map((o) => [o.slug, o.published]));
    const out = next.map((p) => ({ ...p, published: flags.get(p.slug) ?? p.published }));
    // Anything not in the submitted order is kept at the end so a stale tab can never delete a project.
    for (const p of all) if (!out.some((x) => x.slug === p.slug)) out.push(p);
    await saveProjects(out, by);
    revalidateSite();
    return { ok: true };
  });
}

export async function deleteProjectAction(slug: string): Promise<Result> {
  const by = await requireAdmin();
  return attempt(async () => {
    const all = await getAllProjects(true);
    await saveProjects(all.filter((p) => p.slug !== slug), by);
    revalidateSite();
    return { ok: true };
  });
}


export async function setEnquiryHandled(id: string, handled: boolean): Promise<Result> {
  await requireAdmin();
  const all = await getEnquiries();
  await saveEnquiries(all.map((e) => (e.id === id ? { ...e, handled } : e)));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<Result> {
  await requireAdmin();
  const all = await getEnquiries();
  await saveEnquiries(all.filter((e) => e.id !== id));
  revalidatePath("/admin", "layout");
  return { ok: true };
}
