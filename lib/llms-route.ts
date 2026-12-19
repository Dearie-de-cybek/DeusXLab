import { siteOrigin } from "./seo";
import { buildLlms } from "./llms";
import { getSite } from "./store";

/** Shared handler for /llms.txt and /llms-full.txt. Honours the "indexable" switch like robots and the sitemap do. */
export async function llmsResponse(full: boolean) {
  const { seo } = await getSite();
  if (!seo.indexable) return new Response("Not found", { status: 404 });
  return new Response(await buildLlms(siteOrigin(seo.url), full), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
