"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "motion/react";
import type { ProjectRecord } from "@/lib/schema";
import { TLink } from "../PageTransition";
import PlateArt from "./PlateArt";

const ALL = "All projects";

/** Archive: filter by industry or discipline, then a typographic index with a pointer-following preview. */
export default function Archive({ projects }: { projects: ProjectRecord[] }) {
  const [filter, setFilter] = useState<{ type: "all" | "industry" | "tag"; value: string }>({ type: "all", value: ALL });
  const [hover, setHover] = useState<string | null>(null);

  const industries = useMemo(() => Array.from(new Set(projects.map((p) => p.industry).filter(Boolean))), [projects]);
  const tags = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.tags))), [projects]);
  const list = projects.filter((p) => filter.type === "all" || (filter.type === "industry" ? p.industry === filter.value : p.tags.includes(filter.value)));

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 26 });
  const sy = useSpring(my, { stiffness: 220, damping: 26 });
  const hp = projects.find((p) => p.slug === hover);
  const on = (type: "all" | "industry" | "tag", value: string) => filter.type === type && filter.value === value;

  return (
    <div className="ar" id="archive">
      <div className="ar-top">
        <p className="mono">Archive</p>
        <p className="mono ar-n" aria-live="polite">
          {list.length} of {projects.length}
        </p>
      </div>
      <div className="ar-bar">
        <div className="ar-group" role="group" aria-label="Filter by industry">
          <button type="button" aria-pressed={on("all", ALL)} onClick={() => setFilter({ type: "all", value: ALL })}>
            {ALL}
          </button>
          {industries.map((t) => (
            <button key={t} type="button" aria-pressed={on("industry", t)} onClick={() => setFilter({ type: "industry", value: t })}>
              {t}
            </button>
          ))}
        </div>
        <div className="ar-group ar-group-disc" role="group" aria-label="Filter by discipline">
          {tags.map((t) => (
            <button key={t} type="button" aria-pressed={on("tag", t)} onClick={() => setFilter({ type: "tag", value: t })}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <ol
        className="ar-index"
        onPointerMove={(e) => {
          mx.set(e.clientX + 24);
          my.set(e.clientY - 120);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {list.map((p, i) => (
          <li key={p.slug}>
            <TLink href={`/work/${p.slug}`} color={p.palette.bg} onPointerEnter={() => setHover(p.slug)} onFocus={() => setHover(p.slug)} onBlur={() => setHover(null)}>
              <span className="mono ar-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="ar-title">{p.title}</span>
              <span className="ar-tag">{p.tagline}</span>
              <span className="mono ar-kind">{p.industry || p.kind}</span>
              <span className="ar-go" aria-hidden="true">
                {"→"}
              </span>
            </TLink>
          </li>
        ))}
      </ol>

      <AnimatePresence>
        {hp && (
          <motion.div
            key="preview"
            className="ar-preview"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          >
            {hp.shots[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hp.shots[0].src} alt="" className="ar-preview-img" />
            ) : (
              <PlateArt art={hp.art} palette={hp.palette} className="ar-preview-art" />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {list.length === 0 && <p className="mono">Nothing here yet.</p>}
    </div>
  );
}
