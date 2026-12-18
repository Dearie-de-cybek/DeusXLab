"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import type { Stage } from "@/lib/content";
import { STAR_PATH } from "../Star";

const N = 36;
const S = 18; // base element size
const C = 300; // svg centre

const lcg = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const rnd = lcg(7);
const scatter = Array.from({ length: N }, () => ({ x: 60 + rnd() * 480, y: 60 + rnd() * 480, s: 0.5 + rnd() * 0.9, o: 0.35 + rnd() * 0.65 }));

const col = (i: number) => i % 6;
const row = (i: number) => Math.floor(i / 6);

type St = { x: (i: number) => number; y: (i: number) => number; s: (i: number) => number; r: number; o: (i: number) => number; fill: (i: number) => string; rot?: (i: number) => number };

const INK = "#14110f";
const PAPER = "#f4f0e6";

const STAGES: St[] = [
  { x: (i) => scatter[i].x, y: (i) => scatter[i].y, s: (i) => scatter[i].s, r: 9, o: (i) => scatter[i].o, fill: () => INK },
  { x: (i) => 90 + col(i) * 84, y: (i) => 90 + row(i) * 84, s: () => 0.7, r: 1.5, o: () => 1, fill: () => INK },
  { x: (i) => 90 + col(i) * 84, y: (i) => 90 + row(i) * 84, s: (i) => ((col(i) + row(i)) % 3 === 0 ? 4.1 : (col(i) * row(i)) % 4 === 1 ? 2.4 : 0.7), r: 1.5, o: () => 1, fill: (i) => (["#e955c3", "#fbe254", "#44dedc", INK, PAPER, "#f9b11f"] as const)[(col(i) * 2 + row(i)) % 6] },
  { x: (i) => 130 + col(i) * 70 + Math.floor(row(i) / 2) * 44, y: (i) => 440 - Math.floor(row(i) / 2) * 120 - (row(i) % 2) * 46 + col(i) * -6, s: () => 3.2, r: 1.5, o: (i) => 0.78 + Math.floor(row(i) / 2) * 0.1, fill: (i) => (["#e955c3", "#fbe254", "#44dedc"] as const)[Math.floor(row(i) / 2)], rot: () => 0 },
  { x: (i) => 120 + (i % 3) * 180, y: (i) => 52 + Math.floor(i / 3) * 44, s: () => 1.1, r: 9, o: () => 1, fill: (i) => (i % 3 === 1 ? "#f22a1b" : INK) },
  { x: (i) => C + Math.cos((i / N) * Math.PI * 2 - Math.PI / 2) * 215, y: (i) => C + Math.sin((i / N) * Math.PI * 2 - Math.PI / 2) * 215, s: () => 0.85, r: 9, o: () => 1, fill: (i) => (["#e955c3", "#fbe254", "#44dedc", "#f9b11f"] as const)[i % 4] },
];

/**
 * Chapter 6 - Method.
 * One object evolves through six states: scattered points -> structure -> surfaces -> layers -> connections -> loop.
 * Pinned and scrubbed on every viewport (sticky pin works with native touch scrolling).
 */
export default function Method({ kicker, stages }: { kicker: string; stages: Stage[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, motion: MOTION }, (ctx) => {
        let last = -1;
        const els = gsap.utils.toArray<SVGRectElement>(".mt-cell");
        const set = (st: St) => gsap.set(els, { x: st.x, y: st.y, scale: st.s, opacity: st.o, fill: st.fill, attr: { rx: st.r } });
        set(STAGES[0]);
        if (ctx.conditions?.reduce) return;

        const lines = gsap.utils.toArray<SVGLineElement>(".mt-link");
        gsap.set(lines, { strokeDasharray: 200, strokeDashoffset: 200 });
        gsap.set(".mt-star", { scale: 0, opacity: 0, transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${innerHeight * 4}`,
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            onUpdate: (self) => {
              const i = Math.min(5, Math.floor(self.progress * 6 + 0.12));
              if (i !== last) {
                last = i;
                setActive(i);
              }
            },
          },
        });
        tl.to({}, { duration: 6 }, 0); // fixes timeline length to 6 units
        for (let s = 1; s < 6; s++) {
          const st = STAGES[s];
          tl.to(els, { x: st.x, y: st.y, scale: st.s, opacity: st.o, fill: st.fill, attr: { rx: st.r }, duration: 0.75, stagger: { amount: 0.18, from: "center" } }, s);
        }
        tl.to(lines, { strokeDashoffset: 0, duration: 0.5, stagger: 0.04 }, 4.4)
          .to(lines, { opacity: 0, duration: 0.3 }, 5.0)
          .to(".mt-star", { scale: 1, opacity: 1, rotate: 90, duration: 0.8, ease: "back.out(1.6)" }, 5.4);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const m = stages[active];

  return (
    <section ref={root} className="mt" data-chapter="method" id="method">
      <div className="mt-inner">
        <div className="mt-copy">
          <p className="mono">{kicker}</p>
          {stages.map((x, i) => (
            <div key={x.n} className="mt-stage" hidden={i !== active}>
              <p className="mt-n" aria-hidden="true">
                {x.n}
              </p>
              <h2 className="mt-name">{x.name}</h2>
              <p className="mt-line" aria-live={i === active ? "polite" : undefined}>
                {x.line}
              </p>
            </div>
          ))}
          <ol className="mt-steps" aria-label="Stages">
            {stages.map((x, i) => (
              <li key={x.n} data-on={i === active} data-past={i < active}>
                {x.name}
              </li>
            ))}
          </ol>
        </div>

        <svg className="mt-svg" viewBox="0 0 600 600" role="img" aria-label={`Diagram of stage ${m.n}, ${m.name}`}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} className="mt-link" x1={120} x2={480} y1={52 + i * 44} y2={52 + i * 44} stroke={INK} strokeWidth="1.5" />
          ))}
          {Array.from({ length: N }, (_, i) => (
            <rect key={i} className="mt-cell" x={-S / 2} y={-S / 2} width={S} height={S} rx={9} fill={INK} transform={`translate(${scatter[i].x} ${scatter[i].y}) scale(${scatter[i].s})`} />
          ))}
          <g className="mt-star" transform="translate(300 300)">
            <path d={STAR_PATH} transform="translate(-60 -60) scale(1.2)" fill={INK} />
          </g>
        </svg>
      </div>
    </section>
  );
}
