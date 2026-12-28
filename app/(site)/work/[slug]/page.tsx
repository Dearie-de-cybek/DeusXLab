import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug, getProjects, getSite } from "@/lib/store";
import { buildPageMetadata, buildProjectJsonLd, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import LivePreview from "@/components/work/LivePreview";
import { checkFrame } from "@/lib/embed";
import ShowStage from "@/components/work/ShowStage";
import Composition from "@/components/work/Device";
import Gallery from "@/components/work/Gallery";
import Reveal from "@/components/work/Reveal";
import SetTheme from "@/components/SetTheme";
import Mark from "@/components/work/Mark";
import { brandFont, fontName } from "@/lib/brand-fonts";
import { TLink } from "@/components/PageTransition";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const [p, site] = await Promise.all([getProjectBySlug((await params).slug), getSite()]);
  if (!p) return {};
  const title = p.seo.title || `${p.title}: ${p.kind} Case Study`;
  const socialTitle = `${p.seo.title || p.title} / ${site.identity.name}`;
  const description = p.seo.description || p.overview || p.tagline;
  const firstShot = p.shots[0];
  const image = p.seo.ogImage
    ? { url: p.seo.ogImage, alt: p.title }
    : firstShot
      ? { url: firstShot.src, width: firstShot.w, height: firstShot.h, alt: `${p.title}: ${firstShot.caption || p.kind}` }
      : { url: `/api/og/work/${p.slug}`, width: 1200, height: 630, alt: `${p.title}: ${p.tagline}` };

  return buildPageMetadata({
    site,
    pathname: `/work/${p.slug}`,
    title,
    socialTitle,
    description,
    image,
    type: "article",
    tags: [...p.tags, p.industry].filter(Boolean),
  });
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
  // A site that refuses to be framed would show a browser error, so its preview is left out. Only an explicit refusal
  // counts: a timeout or bot check from the build server says nothing about what a reader's browser will get.
  const canFrame = p.embed ? !(await checkFrame(p.embed, { next: { revalidate: 3600 } } as RequestInit)).refused : false;
  const origin = siteOrigin(site.seo.url);
  const ld = buildProjectJsonLd(site, p, origin);
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];
  const c = p.palette;
  const engineered = [...p.engineering];
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  const display = brandFont(p.fonts?.display);
  const faces = [...new Set([p.fonts?.display, p.fonts?.body])].filter((f) => f !== undefined && f !== "");

  return (
    <article className="cs" style={{ "--bg": c.bg, "--fg": c.fg, "--ac": c.accent, "--ac2": c.accent2, ...brandFont(p.fonts?.body) } as React.CSSProperties}>
      <SetTheme theme={isLight(c.bg) ? "light" : "dark"} label={p.industry || p.kind} />
      <JsonLd data={ld} />

      <header className="cs-hero">
        <div className="cs-hero-copy">
          <Mark p={p} large />
          <p className="mono cs-eyebrow">
            {String(i + 1).padStart(2, "0")} / {p.industry || p.kind} / {p.kind}
          </p>
          <h1 className="cs-title" data-brand={p.fonts?.display || undefined} style={display}>
            <span className="mask">
              <span>{p.title}</span>
            </span>
          </h1>
          <p className="cs-tagline">{p.tagline}</p>
        </div>
        <ShowStage p={p}>
          <Composition p={p} priority />
        </ShowStage>
      </header>

      {canFrame && <LivePreview p={p} />}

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

      <Section n={num()} title="Brand">
        <ul className="cs-swatches">
          {[c.bg, c.fg, c.accent, c.accent2].map((hex, k) => (
            <li key={`${hex}-${k}`}>
              <i style={{ background: hex }} />
              <span className="mono">{hex}</span>
            </li>
          ))}
        </ul>
        {faces.length > 0 && (
          <ul className="cs-faces">
            {faces.map((f) => (
              <li key={f}>
                <b style={brandFont(f)}>Aa</b>
                <span className="mono">{fontName(f)}</span>
              </li>
            ))}
          </ul>
        )}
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
