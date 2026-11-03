"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "motion/react";
import { projects } from "@/lib/content";
import { TLink } from "../PageTransition";
import Plate from "./Plate";
import PlateArt from "./PlateArt";

const ALL = "All";

/** Archive: a typographic Index (hover previews follow the pointer) or large Plates. Filter by discipline. */
export default function Archive() {
  const [view, setView] = useState<"index" | "plates">("index");
  const [tag, setTag] = useState(ALL);
  const [hover, setHover] = useState<string | null>(null);

  const tags = useMemo(() => [ALL, ...Array.from(new Set(projects.flatMap((p) => p.tags)))], []);
  const list = projects.filter((p) => tag === ALL || p.tags.includes(tag));

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 26 });
  const sy = useSpring(my, { stiffness: 220, damping: 26 });
  const hp = projects.find((p) => p.slug === hover);

  return (
    <div className="ar">
      <div className="ar-bar">
        <div className="ar-tags" role="group" aria-label="Filter by discipline">
          {tags.map((t) => (
            <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="ar-view" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "index"} onClick={() => setView("index")}>
            Index
          </button>
          <button type="button" aria-pressed={view === "plates"} onClick={() => setView("plates")}>
            Plates
          </button>
        </div>
      </div>

      {view === "index" ? (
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
              <TLink
                href={`/work/${p.slug}`}
                color={p.palette.bg}
                onPointerEnter={() => setHover(p.slug)}
                onFocus={() => setHover(p.slug)}
                onBlur={() => setHover(null)}
              >
                <span className="mono ar-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="ar-title">{p.title}</span>
                <span className="ar-tag">{p.tagline}</span>
                <span className="mono ar-kind">{p.kind}</span>
              </TLink>
            </li>
          ))}
        </ol>
      ) : (
        <div className="ar-plates">
          {list.map((p, i) => (
            <Plate key={p.slug} p={p} i={i} className={["p-tall", "p-wide", "p-sq"][i % 3]} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {view === "index" && hp && (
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
            <PlateArt art={hp.art} palette={hp.palette} className="ar-preview-art" />
          </motion.div>
        )}
      </AnimatePresence>

      {list.length === 0 && <p className="mono">No projects in this discipline yet.</p>}
    </div>
  );
}
