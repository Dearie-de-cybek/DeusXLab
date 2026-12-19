import { promises as fs } from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { getProjects, getSite } from "@/lib/store";
import { absUrl, siteOrigin } from "@/lib/seo";

async function latestContentMtime(): Promise<Date> {
  const files = [
    path.join(process.cwd(), "data", "site.json"),
    path.join(process.cwd(), "data", "projects.json"),
    path.join(process.cwd(), "lib", "content.ts"),
  ];
  let latest = 0;
  for (const f of files) {
    try {
      const st = await fs.stat(/*turbopackIgnore: true*/ f);
      if (st.mtimeMs > latest) latest = st.mtimeMs;
    } catch {
      // Optional file may not exist yet.
    }
  }
  return latest > 0 ? new Date(latest) : new Date();
}

// Built per request, so newly published content shows without a rebuild.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, projects, lastModified] = await Promise.all([getSite(), getProjects(), latestContentMtime()]);
  const { seo } = site;
  const base = siteOrigin(seo.url);
  if (!seo.indexable) return [];

  const hasProducts = site.products.some((p) => p.visible && p.name);
  const staticRoutes = ["work", "capabilities", ...(hasProducts ? ["products"] : []), "method", "careers", "contact", "privacy"];

  return [
    { url: `${base}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...staticRoutes.map((r) => ({
      url: `${base}/${r}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...projects.map((p) => ({
      url: `${base}/work/${p.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
      ...(p.shots.length ? { images: p.shots.map((s) => absUrl(base, s.src)) } : {}),
    })),
  ];
}
