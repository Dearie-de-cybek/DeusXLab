import type { MetadataRoute } from "next";
import { getSite } from "@/lib/store";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSite();
  const sitemap = /^https?:\/\//.test(seo.url) && seo.indexable ? `${seo.url.replace(/\/$/, "")}/sitemap.xml` : undefined;
  return {
    rules: seo.indexable ? { userAgent: "*", allow: "/", disallow: "/admin" } : { userAgent: "*", disallow: "/" },
    sitemap,
  };
}
