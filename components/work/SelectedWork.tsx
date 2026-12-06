import type { ProjectRecord } from "@/lib/schema";
import { TLink } from "../PageTransition";
import Reveal from "./Reveal";
import Composition from "./Device";
import Archive from "./Archive";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const pad = (n: number) => String(n).padStart(2, "0");

function Meta({ p }: { p: ProjectRecord }) {
  return (
    <p className="sw-meta mono">
      <span>{p.industry || p.kind}</span>
      <span>{p.kind}</span>
    </p>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="sw-tags mono" aria-label="Disciplines">
      {tags.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Featured({ p }: { p: ProjectRecord }) {
  return (
    <Reveal as="article" className="sw-feat" style={{ "--bg": p.palette.bg, "--fg": p.palette.fg, "--ac": p.palette.accent } as React.CSSProperties}>
      <TLink href={`/work/${p.slug}`} color={p.palette.bg} className="sw-feat-link" aria-label={`Explore ${p.title}`}>
        <div className="sw-feat-stage">
          <Composition p={p} priority />
        </div>
        <div className="sw-feat-copy">
          <p className="mono sw-n">
            {pad(1)} / Featured
          </p>
          <h3 className="sw-feat-title">
            <span className="mask">
              <span>{p.title}</span>
            </span>
          </h3>
          <Meta p={p} />
          <p className="sw-feat-text">{p.tagline}</p>
          <Tags tags={p.tags} />
          <span className="sw-go mono">
            Explore project <i aria-hidden="true">{"→"}</i>
          </span>
        </div>
      </TLink>
    </Reveal>
  );
}

function Item({ p, i }: { p: ProjectRecord; i: number }) {
  const side = i % 2 === 0 ? "a" : "b";
  return (
    <Reveal as="article" className={`sw-item sw-${side} sw-l-${p.layout}`} style={{ "--bg": p.palette.bg, "--fg": p.palette.fg, "--ac": p.palette.accent } as React.CSSProperties}>
      <TLink href={`/work/${p.slug}`} color={p.palette.bg} className="sw-item-link" aria-label={`${p.title}: ${p.tagline}`}>
        <div className="sw-media">
          <Composition p={p} />
        </div>
        <div className="sw-copy">
          <p className="mono sw-n">{pad(i + 2)}</p>
          <h3>{p.title}</h3>
          <Meta p={p} />
          <p className="sw-text">{p.tagline}</p>
          <Tags tags={p.tags} />
          <span className="sw-arrow" aria-hidden="true">
            {"→"}
          </span>
        </div>
      </TLink>
    </Reveal>
  );
}

/**
 * Selected Work: an editorial introduction, one featured project like a magazine cover, then an asymmetric run of
 * the rest. Every project is composed from its own captures (see Device.tsx). With `archive`, ends in the filterable archive.
 */
export default function SelectedWork({ projects, archive = false }: { projects: ProjectRecord[]; archive?: boolean }) {
  const [first, ...rest] = projects;
  const industries = new Set(projects.map((p) => p.industry).filter(Boolean)).size;
  return (
    <section className="sw" data-chapter="work" id="work" aria-labelledby="sw-h">
      <header className="sw-intro">
        <Reveal>
          <p className="mono">04 / Selected work</p>
        </Reveal>
        <Reveal as="h2" id="sw-h" className="sw-h" delay={80}>
          <span className="mask">
            <span>Engineered for</span>
          </span>
          <span className="mask">
            <span>
              <em>different worlds.</em>
            </span>
          </span>
        </Reveal>
        <Reveal className="sw-intro-side" delay={160}>
          <p>A selection of digital products, platforms and systems we&rsquo;ve designed and engineered across different industries.</p>
          <p className="mono sw-count">
            {WORDS[projects.length] ?? projects.length} {projects.length === 1 ? "project" : "projects"} · {industries} {industries === 1 ? "industry" : "industries"}
          </p>
        </Reveal>
      </header>

      {first && <Featured p={first} />}
      <div className="sw-run">
        {rest.map((p, i) => (
          <Item key={p.slug} p={p} i={i} />
        ))}
      </div>

      {archive ? (
        <Archive projects={projects} />
      ) : (
        <div className="sw-more">
          <TLink href="/work" color="#14110f" className="sw-more-link">
            Open the full archive <span aria-hidden="true">{"→"}</span>
          </TLink>
        </div>
      )}
    </section>
  );
}
