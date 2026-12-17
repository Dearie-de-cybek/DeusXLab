import { siteOrigin } from "./seo";
import { buildLlms } from "./llms";
import { getSite } from "./store";

/** Shared handler for /llms.txt and /llms-full.txt. Honours the "indexable" switch like robots and the sitemap do. */
export async function llmsResponse(req: Request, full: boolean) {
  const { seo } = await getSite();
  if (!seo.indexable) return new Response("Not found", { status: 404 });
  // No configured address yet: use the one this request arrived on rather than inventing one.
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const origin = siteOrigin(seo.url) || (host ? `${proto}://${host}` : new URL(req.url).origin);
  return new Response(await buildLlms(origin, full), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
