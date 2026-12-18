import type { Metadata } from "next";
import { getContent, getSite } from "@/lib/store";
import { buildCapabilitiesJsonLd, buildPageMetadata, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import SetTheme from "@/components/SetTheme";
import DotFigure from "@/components/DotFigure";
import { TLink } from "@/components/PageTransition";

const DESCRIPTION =
  "Enterprise systems, applied AI, creative production, robotics and edge, infrastructure, compute optimization, FinTech and technical advisory.";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return buildPageMetadata({
    site,
    pathname: "/capabilities",
    title: "Capabilities",
    socialTitle: `Capabilities / ${site.identity.name}`,
    description: DESCRIPTION,
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function CapabilitiesPage() {
  const [site, { capabilities }] = await Promise.all([getSite(), getContent()]);
  return (
    <div className="pg">
      <JsonLd data={buildCapabilitiesJsonLd(site, capabilities, siteOrigin(site.seo.url))} />
      <SetTheme theme="light" label="Capabilities" />
      <header className="pg-head">
        <p className="mono">Capabilities</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>
              Eight disciplines. <em>One system.</em>
            </span>
          </span>
        </h1>
        <p className="pg-lead">One team across strategy, design, engineering and integration.</p>
        <nav aria-label="Capabilities on this page">
          <ol className="pg-index">
            {capabilities.map((c, i) => (
              <li key={c.id} style={{ "--c": c.color } as React.CSSProperties}>
                <a href={`#${c.id}`}>
                  <span className="mono">{pad(i + 1)}</span> {c.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {capabilities.map((c, i) => (
        <section key={c.id} id={c.id} className="cap" style={{ "--c": c.color, "--t": c.ink } as React.CSSProperties} aria-labelledby={`${c.id}-h`}>
          <div className="cap-copy">
            <p className="mono">{pad(i + 1)}</p>
            <h2 id={`${c.id}-h`}>{c.name}</h2>
            <p className="cr-line">{c.line}</p>
            <ul className="cr-covers" aria-label="Covers">
              {c.covers.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="cap-fig">
            <DotFigure shape={i} color={c.ink} />
          </div>
        </section>
      ))}

      <div className="pg-next">
        <TLink href="/contact">
          Start a project <span aria-hidden="true">{"→"}</span>
        </TLink>
      </div>
    </div>
  );
}
