import type { MetadataRoute } from "next";
import { getSite } from "@/lib/store";
import { siteOrigin } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSite();
  const origin = siteOrigin(seo.url);
  return {
    // Everyone is welcome, search engines and AI crawlers alike, except the CRM and its endpoints.
    rules: seo.indexable ? { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] } : { userAgent: "*", disallow: "/" },
    sitemap: origin && seo.indexable ? `${origin}/sitemap.xml` : undefined,
    host: origin && seo.indexable ? origin : undefined,
  };
}
