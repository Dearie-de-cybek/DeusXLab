import type { Metadata } from "next";
import { getContent, getSite } from "@/lib/store";
import { buildMethodJsonLd, buildPageMetadata, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ChapterDriver from "@/components/chapters/ChapterDriver";
import Method from "@/components/chapters/Method";
import { TLink } from "@/components/PageTransition";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return buildPageMetadata({
    site,
    pathname: "/method",
    title: "Method",
    socialTitle: `Method / ${site.identity.name}`,
    description: "Understand, architect, design, engineer, integrate, evolve: how DeusX Lab takes a system from first conversation to live and improving.",
  });
}

export default async function MethodPage() {
  const [site, { stages }] = await Promise.all([getSite(), getContent()]);
  return (
    <>
      <JsonLd data={buildMethodJsonLd(site, stages, siteOrigin(site.seo.url))} />
      <ChapterDriver />
      <header className="pg-head pg-head-open" data-chapter="method">
        <p className="mono">Method</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>
              From first conversation <em>to a system that keeps moving.</em>
            </span>
          </span>
        </h1>
        <p className="pg-lead">Six stages. Scroll to watch one object pass through all of them.</p>
      </header>

      <Method kicker="The six stages" stages={stages} />

      <div className="pg pg-after">
        <ol className="pg-stages">
          {stages.map((m) => (
            <li key={m.n}>
              <span className="mono">{m.n}</span>
              <h2>{m.name}</h2>
              <p>{m.line}</p>
            </li>
          ))}
        </ol>
        <div className="pg-next">
          <TLink href="/contact">
            Start a project <span aria-hidden="true">{"→"}</span>
          </TLink>
        </div>
      </div>
    </>
  );
}
