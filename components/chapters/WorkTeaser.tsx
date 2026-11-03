"use client";
import { useRef } from "react";
import { gsap, useGSAP, DESKTOP, REDUCED } from "@/lib/gsap";
import { projects } from "@/lib/content";
import Plate from "../work/Plate";
import { TLink } from "../PageTransition";

const SHAPES = ["p-tall", "p-wide", "p-sq", "p-tall", "p-wide", "p-sq"];
const DROPS = ["0vh", "14vh", "2vh", "10vh", "0vh", "12vh"];

/**
 * Chapter 4 - Work.
 * Desktop: pinned horizontal story, plates at different scales and heights. Mobile: a vertical stack.
 */
export default function WorkTeaser() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, desktop: DESKTOP }, (ctx) => {
        if (!ctx.conditions?.desktop || ctx.conditions?.reduce) return;
        const track = root.current!.querySelector<HTMLElement>(".wk-track")!;
        const dist = () => track.scrollWidth - innerWidth + innerWidth * 0.08;
        const move = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".wk-track .plate-media").forEach((m) => {
          gsap.fromTo(
            m.querySelector(".plate-art"),
            { xPercent: -6 },
            { xPercent: 6, ease: "none", scrollTrigger: { trigger: m, containerAnimation: move, start: "left right", end: "right left", scrub: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="wk" data-chapter="work" id="work">
      <div className="wk-track">
        <div className="wk-head">
          <p className="mono">04 / Work</p>
          <h2>
            Six products. <em>Six different worlds.</em>
          </h2>
          <TLink href="/work" color="#14110f" className="wk-all">
            Open the archive <span aria-hidden="true">{"→"}</span>
          </TLink>
        </div>
        {projects.map((p, i) => (
          <Plate key={p.slug} p={p} i={i} className={SHAPES[i % SHAPES.length]} drop={DROPS[i]} />
        ))}
      </div>
    </section>
  );
}
