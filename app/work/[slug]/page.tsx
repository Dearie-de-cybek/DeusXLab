import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/content";
import PlateArt from "@/components/work/PlateArt";
import SetTheme from "@/components/SetTheme";
import { TLink } from "@/components/PageTransition";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.title, description: p.tagline } : {};
}

function Pending({ what }: { what: string }) {
  return (
    <p className="cs-pending mono">
      Pending: {what}. Not published until it is real.
    </p>
  );
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const { palette: c } = p;

  return (
    <article className="cs" style={{ "--bg": c.bg, "--fg": c.fg, "--ac": c.accent, "--ac2": c.accent2 } as React.CSSProperties}>
      <SetTheme theme={p.slug === "paringa-park-view" ? "light" : "dark"} label={p.kind} />

      <header className="cs-open">
        <PlateArt art={p.art} palette={c} className="cs-open-art" />
        <div className="cs-open-copy">
          <p className="mono">
            {String(i + 1).padStart(2, "0")} / {p.kind} / {p.client}
          </p>
          <h1>{p.title}</h1>
          <p className="cs-tagline">{p.tagline}</p>
        </div>
      </header>

      <div className="cs-body">
        <aside className="cs-sticky" aria-hidden="true">
          <PlateArt art={p.art} palette={c} className="cs-sticky-art" />
          {!p.hasRealVisuals && <span className="mono cs-ph">Placeholder artwork. Real captures to come.</span>}
        </aside>

        <div className="cs-sections">
          <section>
            <h2 className="mono">01 Problem</h2>
            <Pending what="the client's original brief" />
          </section>
          <section>
            <h2 className="mono">02 Strategy</h2>
            <Pending what="the approach and the decisions behind it" />
          </section>
          <section>
            <h2 className="mono">03 Design</h2>
            <ul>
              {p.design.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mono">04 Engineering</h2>
            <ul>
              {p.engineering.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mono">05 Implementation</h2>
            <p className="cs-lead">What shipped.</p>
            <ul>
              {p.observed.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mono">06 Verified outcome</h2>
            <Pending what="measured results with a source" />
          </section>

          <section className="cs-meta">
            <h2 className="mono">Credit and links</h2>
            <p>{p.credit.label}</p>
            <p className="cs-links">
              {p.links.live && (
                <a href={p.links.live} target="_blank" rel="noopener noreferrer">
                  View live site <span aria-hidden="true">{"↗"}</span>
                </a>
              )}
              {p.links.play && (
                <a href={p.links.play} target="_blank" rel="noopener noreferrer">
                  Google Play listing <span aria-hidden="true">{"↗"}</span>
                </a>
              )}
            </p>
          </section>
        </div>
      </div>

      <TLink href={`/work/${next.slug}`} color={next.palette.bg} className="cs-next" style={{ "--nbg": next.palette.bg, "--nfg": next.palette.fg } as React.CSSProperties}>
        <span className="mono">Next project</span>
        <span className="cs-next-title">{next.title}</span>
      </TLink>
    </article>
  );
}
