import type { MetadataRoute } from "next";
import { getSite } from "@/lib/store";
import { siteOrigin } from "@/lib/seo";

const AI_AND_SEARCH_AGENTS = [
  "*",
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
];

// Built per request, so a change to the site settings shows without a rebuild.
export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSite();
  const origin = siteOrigin(seo.url);

  if (!seo.indexable) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: AI_AND_SEARCH_AGENTS.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: ["/admin", "/api/admin"],
    })),
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
