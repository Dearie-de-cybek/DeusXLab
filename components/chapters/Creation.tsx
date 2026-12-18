"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import type { SiteContent } from "@/lib/content";
import DotFigure from "../DotFigure";

const pad = (n: number) => String(n).padStart(2, "0");
/** Header text is light only on the deep cobalt; every other stop takes ink. */
const toneOf = (i: number) => (i === 0 ? "dark" : "light");

/**
 * Chapter 3 - Creation.
 * One spectrum, eight disciplines. Pinned: each capability floods the screen with its own stop of the logo's
 * colours, opening from its segment of the rail, and one body of dots re-forms into its figure.
 */
export default function Creation({ text, capabilities }: { text: SiteContent["creation"]; capabilities: SiteContent["capabilities"] }) {
  const N = capabilities.length;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, motion: MOTION }, (ctx) => {
        if (ctx.conditions?.reduce) {
          // Unpinned the bands stack, so the header takes its tone from whichever band is under it.
          gsap.utils.toArray<HTMLElement>(".cr-slide").forEach((el, i) =>
            ScrollTrigger.create({
              trigger: el,
              start: "top 40px",
              end: "bottom 40px",
              onToggle: (self) => {
                if (self.isActive) document.documentElement.dataset.theme = toneOf(i);
              },
            }),
          );
          return;
        }
        pin.current = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: () => `+=${innerHeight * 0.7 * N}`,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const at = self.progress * N;
            const i = Math.min(N - 1, Math.floor(at));
            root.current?.style.setProperty("--p", String(Math.min(1, at - i)));
            setActive(i);
          },
        });
        return () => (pin.current = null);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  useEffect(() => {
    if (pin.current?.isActive) document.documentElement.dataset.theme = toneOf(active);
  }, [active]);

  const go = (i: number) => {
    const t = pin.current;
    if (!t) return;
    window.scrollTo({ top: t.start + ((i + 0.35) / N) * (t.end - t.start), behavior: "smooth" });
  };

  return (
    <section ref={root} className="cr" data-chapter="creation" data-tone={toneOf(active)} id="creation" aria-labelledby="cr-h">
      <h2 id="cr-h" className="sr-only">
        {text.title}
      </h2>

      {capabilities.map((c, i) => (
        <article key={c.id} className="cr-slide" data-on={i <= active} data-cur={i === active} style={{ "--c": c.color, "--t": c.ink, "--ox": `${((i + 0.5) / N) * 100}%` } as React.CSSProperties}>
          <p className="mono cr-kicker">
            <span>{text.kicker}</span>
            <span aria-hidden="true">
              {pad(i + 1)} / {pad(N)}
            </span>
          </p>
          <div className="cr-copy">
            <h3 className="cr-title">
              <span className="mask">
                <span>{c.name}</span>
              </span>
            </h3>
            <p className="cr-line">{c.line}</p>
            <ul className="cr-covers" aria-label="Covers">
              {c.covers.map((x, k) => (
                <li key={x} style={{ "--k": k } as React.CSSProperties}>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}

      <div className="cr-fig">
        <DotFigure shape={active} color={capabilities[active].ink} />
      </div>

      <ol className="cr-rail" aria-label="Capabilities">
        {capabilities.map((c, i) => (
          <li key={c.id} data-cur={i === active} style={{ "--c": c.color, "--t": c.ink } as React.CSSProperties}>
            <button type="button" onClick={() => go(i)} aria-current={i === active ? "step" : undefined} aria-label={c.name}>
              <span className="mono">{pad(i + 1)}</span>
              <span className="cr-short">{c.short}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
