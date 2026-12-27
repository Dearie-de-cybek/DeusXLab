"use client";
import { useEffect, useRef } from "react";
import PlateArt from "./PlateArt";
import type { ProjectRecord } from "@/lib/schema";

/**
 * The lit stage a project's screens stand on: its own artwork far behind, a soft light in its accent, and a slight
 * drift with the pointer. The drift is set straight on the element so React never re-renders for it.
 */
export default function ShowStage({ p, children }: { p: ProjectRecord; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
        el.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
      });
    };
    const rest = () => {
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", rest);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", rest);
    };
  }, []);

  return (
    <div className="cs-hero-stage st" ref={ref}>
      <div className="st-back" aria-hidden="true">
        <PlateArt art={p.art} palette={p.palette} className="st-art" />
      </div>
      <div className="st-front">{children}</div>
    </div>
  );
}
