import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getSite } from "@/lib/store";
import { requestOrigin } from "@/lib/seo";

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

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [{ seo }, hdrs] = await Promise.all([getSite(), headers()]);
  const origin = requestOrigin(seo.url, hdrs);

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
    sitemap: origin ? `${origin}/sitemap.xml` : undefined,
    host: origin,
  };
}
