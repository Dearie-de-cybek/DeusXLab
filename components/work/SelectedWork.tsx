import type { ProjectRecord } from "@/lib/schema";
import { TLink } from "../PageTransition";
import Reveal from "./Reveal";
import Wall from "./Wall";
import Archive from "./Archive";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/**
 * Selected Work: an editorial introduction, then every project's captures on one draggable wall (see Wall.tsx).
 * With `archive`, ends in the filterable archive.
 */
export default function SelectedWork({ projects, archive = false }: { projects: ProjectRecord[]; archive?: boolean }) {
  const n = projects.length;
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
            {WORDS[n] ?? n} {n === 1 ? "project" : "projects"} · {industries} {industries === 1 ? "industry" : "industries"}
          </p>
        </Reveal>
      </header>

      <Wall projects={projects} />

      {archive ? (
        <div className="sw-after">
          <Archive projects={projects} />
        </div>
      ) : (
        <div className="sw-more">
          <TLink href="/work" className="sw-more-link">
            Open the full archive <span aria-hidden="true">{"→"}</span>
          </TLink>
        </div>
      )}
    </section>
  );
}
