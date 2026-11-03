"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { Project } from "@/lib/content";
import { TLink } from "../PageTransition";
import PlateArt from "./PlateArt";

/** One project plate: art, title, and metadata that opens on interaction (hover or focus). */
export default function Plate({ p, i, className = "", drop }: { p: Project; i: number; className?: string; drop?: string }) {
  const [on, setOn] = useState(false);
  return (
    <TLink
      href={`/work/${p.slug}`}
      color={p.palette.bg}
      className={`plate ${className}`}
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      style={{ "--bg": p.palette.bg, "--fg": p.palette.fg, "--ac": p.palette.accent, ...(drop ? { "--drop": drop } : {}) } as React.CSSProperties}
    >
      <div className="plate-media" data-on={on}>
        <PlateArt art={p.art} palette={p.palette} className="plate-art" />
        {!p.hasRealVisuals && <span className="mono plate-ph">Placeholder artwork</span>}
        <AnimatePresence>
          {on && (
            <motion.ul
              className="plate-facts"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {p.observed.slice(0, 3).map((o) => (
                <li key={o}>{o}</li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
      <div className="plate-cap">
        <span className="mono">{String(i + 1).padStart(2, "0")}</span>
        <h3>{p.title}</h3>
        <p className="mono">
          {p.kind} / {p.tags.join(" · ")}
        </p>
      </div>
    </TLink>
  );
}
