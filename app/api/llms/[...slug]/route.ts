import { buildTopicMarkdown } from "@/lib/llms";
import { siteOrigin } from "@/lib/seo";
import { getSite } from "@/lib/store";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { seo } = await getSite();
  if (!seo.indexable) return new Response("Not found", { status: 404 });
  const { slug } = await params;
  const md = await buildTopicMarkdown(siteOrigin(seo.url), slug);
  if (!md) return new Response("Not found", { status: 404 });
  return new Response(md, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
