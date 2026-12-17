/**
 * The public address of the site, with no trailing slash. Set it in the CRM (Site settings, "Site URL") or with
 * NEXT_PUBLIC_SITE_URL. Without one nothing here invents a domain: canonical links, the sitemap and share images
 * stay off until there is a real address.
 */
export function siteOrigin(seoUrl: string): string | undefined {
  const raw = seoUrl || process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return /^https?:\/\//.test(raw) ? raw.replace(/\/+$/, "") : undefined;
}

/** Safe to drop inside <script type="application/ld+json">. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
