import { ldJson } from "@/lib/seo";

/** Renders a JSON-LD structured data block safely for search engines and AI crawlers. */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(data) }} />;
}
