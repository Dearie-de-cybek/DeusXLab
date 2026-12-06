"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import { capabilities } from "@/lib/content";
import type { ProjectRecord } from "@/lib/schema";
import { TLink } from "../PageTransition";
import { SCENES, SCENE_COPY } from "./CreationScenes";

const N = capabilities.length;
const linked = (a: number, b: number) => capabilities[a].links.includes(b) || capabilities[b].links.includes(a);

/**
 * Chapter 3 - Creation.
 * Eight disciplines as one system. Pinned: scroll walks through them; the matrix shows what each one
 * depends on or feeds. It is the real relationship data, not decoration.
 */
export default function Creation({ projects }: { projects: ProjectRecord[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, motion: MOTION }, (ctx) => {
        if (ctx.conditions?.reduce) return;
        const veil = root.current!.querySelector(".cr-veil");
        let last = -1;
        gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${innerHeight * (N * 0.85 + 0.8)}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const i = Math.min(N - 1, Math.floor(self.progress * (N + 0.4)));
              if (i !== last) {
                last = i;
                setActive(i);
              }
            },
          },
        }).fromTo(veil, { opacity: 0 }, { opacity: 1, ease: "power1.in", duration: 0.12 }, 0.88);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const cap = capabilities[active];

  return (
    <section ref={root} className="cr" data-chapter="creation" id="creation">
      <div className="cr-inner">
        <p className="mono cr-kicker">03 / Creation</p>

        <ol className="cr-list">
          {capabilities.map((c, i) => (
            <li key={c.id} data-on={i === active} data-near={linked(active, i)}>
              <button type="button" onClick={() => setActive(i)} aria-pressed={i === active}>
                <span className="mono cr-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="cr-name">{c.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="cr-side" aria-live="polite">
          <p className="cr-line">{cap.line}</p>

          <div className="cr-viz" role="group" aria-label={`${cap.name}: illustration`}>
            {SCENES.map((Scene, k) => (
              <div key={k} className="cr-scene" data-on={k === active} aria-hidden={k !== active}>
                <Scene />
              </div>
            ))}
          </div>

          <p className="cr-explain">{SCENE_COPY[active].explain}</p>
          <ul className="cr-caps" aria-label="Capabilities">
            {SCENE_COPY[active].caps.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>

          <p className="mono cr-meta cr-meta-w">Works with</p>
          <ul className="cr-with">
            {cap.links.map((l) => (
              <li key={l}>{capabilities[l].name}</li>
            ))}
          </ul>

          <p className="mono cr-meta">Seen in</p>
          <ul className="cr-seen">
            {cap.seenIn.length === 0 && <li className="cr-none">Case study to come</li>}
            {cap.seenIn.map((s) => {
              const p = projects.find((x) => x.slug === s);
              return (
                p && (
                  <li key={s}>
                    <TLink href={`/work/${p.slug}`} color={p.palette.bg}>
                      {p.shots[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="cr-proof" src={p.shots[0].src} alt="" loading="lazy" width={56} height={35} />
                      )}
                      {p.title}
                    </TLink>
                  </li>
                )
              );
            })}
          </ul>
        </div>
      </div>
      <div className="cr-veil" aria-hidden="true" />
    </section>
  );
}
