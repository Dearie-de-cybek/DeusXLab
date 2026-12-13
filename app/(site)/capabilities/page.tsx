import type { Metadata } from "next";
import { capabilities } from "@/lib/content";
import SetTheme from "@/components/SetTheme";
import DotFigure from "@/components/DotFigure";
import { TLink } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Capabilities",
  description: "Enterprise systems, applied AI, creative production, robotics and edge, infrastructure, compute optimization, FinTech and technical advisory.",
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function CapabilitiesPage() {
  return (
    <div className="pg">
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
