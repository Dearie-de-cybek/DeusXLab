import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug, getProjects, getSite } from "@/lib/store";
import { ldJson, siteOrigin } from "@/lib/seo";
import Composition from "@/components/work/Device";
import Gallery from "@/components/work/Gallery";
import Reveal from "@/components/work/Reveal";
import SetTheme from "@/components/SetTheme";
import { TLink } from "@/components/PageTransition";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  if (!p) return {};
  const title = p.seo.title || p.title;
  const description = p.seo.description || p.tagline;
  const { identity, seo } = await getSite();
  const image = p.seo.ogImage || p.shots[0]?.src || (siteOrigin(seo.url) ? "/brand/og.jpg" : "");
  return {
    title,
    description,
    // A page-level openGraph replaces the layout's whole block, so the shared fields are repeated here.
    openGraph: { siteName: identity.name, type: "website", locale: "en", title, description, ...(image ? { images: [image] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) },
  };
}

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.62;
};

function Pending({ what }: { what: string }) {
  return <p className="cs-pending mono">Pending: {what}. Not published until it is real.</p>;
}

function Section({ n, title, children, className = "" }: { n: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <Reveal as="section" className={`cs-sec ${className}`}>
      <h2 className="cs-sec-h">
        <span className="mono">{n}</span>
        <span>{title}</span>
      </h2>
      <div className="cs-sec-body">{children}</div>
    </Reveal>
  );
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, projects, site] = await Promise.all([getProjectBySlug(slug), getProjects(), getSite()]);
  if (!p) notFound();
  const origin = siteOrigin(site.seo.url);
  const shot = p.seo.ogImage || p.shots[0]?.src;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: p.title,
        headline: p.tagline,
        description: p.seo.description || p.overview || p.tagline,
        url: origin ? `${origin}/work/${p.slug}` : undefined,
        image: shot ? (/^https?:\/\//.test(shot) ? shot : origin ? `${origin}${shot}` : undefined) : undefined,
        keywords: p.tags.length ? p.tags.join(", ") : undefined,
        sameAs: [p.links.live, p.links.play].filter(Boolean),
        creator: { "@type": "Organization", name: site.identity.name, url: origin },
      },
      origin && {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Work", item: `${origin}/work` },
          { "@type": "ListItem", position: 3, name: p.title, item: `${origin}/work/${p.slug}` },
        ],
      },
    ].filter(Boolean),
  };
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];
  const c = p.palette;
  const engineered = [...p.engineering];
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <article className="cs" style={{ "--bg": c.bg, "--fg": c.fg, "--ac": c.accent, "--ac2": c.accent2 } as React.CSSProperties}>
      <SetTheme theme={isLight(c.bg) ? "light" : "dark"} label={p.industry || p.kind} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />

      <header className="cs-hero">
        <div className="cs-hero-copy">
          <p className="mono cs-eyebrow">
            {String(i + 1).padStart(2, "0")} / {p.industry || p.kind} / {p.kind}
          </p>
          <h1 className="cs-title">
            <span className="mask">
              <span>{p.title}</span>
            </span>
          </h1>
          <p className="cs-tagline">{p.tagline}</p>
        </div>
        <div className="cs-hero-stage">
          <Composition p={p} priority />
        </div>
      </header>

      <Section n={num()} title="Overview">
        <p className="cs-statement">{p.overview || p.tagline}</p>
        <dl className="cs-facts">
          <div>
            <dt className="mono">Industry</dt>
            <dd>{p.industry || "Not set"}</dd>
          </div>
          <div>
            <dt className="mono">Type</dt>
            <dd>{p.kind}</dd>
          </div>
          <div>
            <dt className="mono">Client</dt>
            <dd>{p.client}</dd>
          </div>
          <div>
            <dt className="mono">Disciplines</dt>
            <dd>{p.tags.join(", ") || "Not set"}</dd>
          </div>
          <div>
            <dt className="mono">Credit</dt>
            <dd>{p.credit.label}</dd>
          </div>
          {(p.links.live || p.links.play) && (
            <div>
              <dt className="mono">Visit</dt>
              <dd className="cs-links">
                {p.links.live && (
                  <a href={p.links.live} target="_blank" rel="noopener noreferrer">
                    Live site <span aria-hidden="true">{"↗"}</span>
                  </a>
                )}
                {p.links.play && (
                  <a href={p.links.play} target="_blank" rel="noopener noreferrer">
                    Google Play <span aria-hidden="true">{"↗"}</span>
                  </a>
                )}
              </dd>
            </div>
          )}
        </dl>
      </Section>

      <Section n={num()} title="The challenge">
        {p.problem ? <p className="cs-prose">{p.problem}</p> : <Pending what="the client's original brief" />}
      </Section>

      <Section n={num()} title="Our approach">
        {p.strategy ? <p className="cs-prose">{p.strategy}</p> : <Pending what="the approach and the decisions behind it" />}
        {p.design.length > 0 && (
          <div className="cs-sub">
            <h3 className="mono">Design</h3>
            <ul className="cs-list">
              {p.design.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section n={num()} title="What we engineered" className="cs-eng">
        {engineered.length > 0 && (
          <ol className="cs-steps">
            {engineered.map((d, k) => (
              <li key={d}>
                <span className="mono">{String(k + 1).padStart(2, "0")}</span>
                <span>{d}</span>
              </li>
            ))}
          </ol>
        )}
        {p.observed.length > 0 && (
          <div className="cs-sub">
            <h3 className="mono">What shipped</h3>
            <ul className="cs-list">
              {p.observed.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Gallery p={p} />

      {p.stack.length > 0 && (
        <Section n={num()} title="Technology stack">
          <ul className="cs-stack">
            {p.stack.map((t) => (
              <li key={t} className="mono">
                {t}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section n={num()} title="The outcome">
        {p.outcome ? (
          <>
            <p className="cs-statement">{p.outcome}</p>
            {p.outcomeSource && <p className="mono cs-source">Source: {p.outcomeSource}</p>}
          </>
        ) : (
          <Pending what="measured results with a source" />
        )}
      </Section>

      <TLink href={`/work/${next.slug}`} color={next.palette.bg} className="cs-next" style={{ "--nbg": next.palette.bg, "--nfg": next.palette.fg } as React.CSSProperties}>
        <span className="mono">Next project</span>
        <span className="cs-next-title">{next.title}</span>
        <span className="cs-next-meta mono">
          {next.industry || next.kind} <i aria-hidden="true">{"→"}</i>
        </span>
      </TLink>
    </article>
  );
}
