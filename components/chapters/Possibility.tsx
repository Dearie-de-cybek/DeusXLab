"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import { field } from "@/lib/field";
import type { SiteContent } from "@/lib/content";

/**
 * Chapter 2 - Possibility.
 * An ink panel opens like an aperture over the field (clip-path, scrubbed). The key words are windows onto
 * different parts of the spectrum. The panel closes again onto the warm field of the next chapter.
 */
export default function Possibility({ text }: { text: SiteContent["possibility"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, motion: MOTION }, (ctx) => {
        if (ctx.conditions?.reduce) return;
        const panel = root.current!.querySelector<HTMLElement>(".poss-panel")!;
        const words = gsap.utils.toArray<HTMLElement>(".poss-word");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: 0.35 },
        });
        gsap.set(panel, { clipPath: "circle(0% at 74% 56%)" });
        tl.to(panel, { clipPath: "circle(150% at 74% 56%)", duration: 0.28 }, 0)
          .to(words, { "--p": 1, duration: 0.5, stagger: 0.04 }, 0.2)
          .to(field, { r0: 0.36, r1: 0.7, duration: 0.16 }, 0.5)
          .to(panel, { clipPath: "circle(0% at 26% 44%)", duration: 0.24 }, 0.76);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  let n = 0;
  return (
    <section ref={root} className="poss" data-chapter="possibility" id="possibility">
      <div className="poss-panel">
        <p className="mono poss-kicker">{text.kicker}</p>
        <h2 className="sr-only">{text.title}</h2>
        {text.lines.map((line, i) => (
          <p className="poss-line" key={i}>
            {line.split(/\s+/).filter(Boolean).map((w) => {
              const idx = n++;
              return (
                <span
                  key={idx}
                  className="poss-word"
                  data-t={w}
                  style={{ "--o": `${(idx * 37) % 100}%`, "--p": 0 } as React.CSSProperties}
                >
                  {w}{" "}
                </span>
              );
            })}
          </p>
        ))}
        <p className="poss-sub">{text.sub}</p>
      </div>
    </section>
  );
}
