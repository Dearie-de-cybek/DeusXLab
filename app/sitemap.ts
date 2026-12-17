import type { MetadataRoute } from "next";
import { getProjects, getSite } from "@/lib/store";
import { siteOrigin } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { seo } = await getSite();
  const base = siteOrigin(seo.url);
  if (!base || !seo.indexable) return [];
  const projects = await getProjects();
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    ...["work", "capabilities", "products", "method", "careers", "contact"].map((r) => ({ url: `${base}/${r}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
