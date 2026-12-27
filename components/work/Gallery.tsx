"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectRecord } from "@/lib/schema";
import type { Shot } from "@/lib/content";
import { ShotFrame } from "./Device";

type Plate = { type: "lead" | "compare" | "pair" | "phones" | "solo"; shots: Shot[]; flip?: boolean };
const isPhone = (s: Shot) => s.kind === "phone" || s.h > s.w * 1.2;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Turns the project's captures into a composition with a clear hierarchy, using every one:
 * a full-width lead, then desktop/phone comparisons (alternating sides), desktop pairs and phone sets.
 */
export function plan(all: Shot[]): Plate[] {
  const q = [...all];
  const out: Plate[] = [];
  const di = q.findIndex((s) => !isPhone(s));
  if (di >= 0) out.push({ type: "lead", shots: q.splice(di, 1) });
  // Two captures, one desktop and one phone: present them together as the lead.
  if (out.length === 1 && q.length === 1 && isPhone(q[0])) return [{ type: "compare", shots: [out[0].shots[0], q[0]] }];
  let flip = false;
  while (q.length) {
    const d = q.filter((s) => !isPhone(s));
    const p = q.filter(isPhone);
    const take = (s: Shot) => q.splice(q.indexOf(s), 1)[0];
    if (d.length && p.length) {
      out.push({ type: "compare", shots: [take(d[0]), take(p[0])], flip });
      flip = !flip;
    } else if (d.length >= 2) out.push({ type: "pair", shots: [take(d[0]), take(d[1])] });
    else if (d.length === 1) out.push({ type: "solo", shots: [take(d[0])] });
    else if (p.length >= 2) out.push({ type: "phones", shots: p.slice(0, 3).map(take) });
    else out.push({ type: "solo", shots: [take(p[0])] });
  }
  return out;
}

function Lightbox({ shots, index, onClose, onGo, title }: { shots: Shot[]; index: number; onClose: () => void; onGo: (i: number) => void; title: string }) {
  const s = shots[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => onGo((index + d + shots.length) % shots.length), [index, onGo, shots.length]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // keep focus inside the dialog
        const f = document.querySelectorAll<HTMLElement>(".lb button");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go, onClose]);

  // Warm the neighbours so stepping is instant.
  useEffect(() => {
    [1, -1].forEach((d) => {
      const n = shots[(index + d + shots.length) % shots.length];
      const im = new Image();
      im.src = n.src;
    });
  }, [index, shots]);

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} gallery`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="lb-top mono">
        <span>
          {pad(index + 1)} / {pad(shots.length)}
        </span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close gallery">
          Close <span aria-hidden="true">{"×"}</span>
        </button>
      </div>
      <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={s.src} className="lb-img" src={s.src} alt={s.caption || `${title} screenshot ${index + 1}`} width={s.w} height={s.h} />
      </div>
      <div className="lb-bar">
        <p className="mono lb-cap" aria-live="polite">
          {s.caption || title}
        </p>
        {shots.length > 1 && (
          <div className="lb-nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous image">
              {"←"}
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image">
              {"→"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Exhibition-style gallery: big, composed plates on a neutral surface; project colour is only an accent. Click any to expand. */
export default function Gallery({ p }: { p: ProjectRecord }) {
  const plates = plan(p.shots);
  const flat = plates.flatMap((pl) => pl.shots);
  const [open, setOpen] = useState<number | null>(null);
  if (!flat.length) return null;

  const cell = (s: Shot) => {
    const i = flat.indexOf(s);
    return (
      <button key={s.id} type="button" className={`gx-cell gx-${s.kind}`} onClick={() => setOpen(i)} aria-label={`Expand image ${i + 1} of ${flat.length}${s.caption ? `: ${s.caption}` : ""}`}>
        <span className="gx-surface">
          <ShotFrame shot={s} p={p} />
        </span>
        <span className="gx-cap mono">
          <span>{pad(i + 1)}</span>
          <span>{s.caption || p.title}</span>
          <span className="gx-zoom" aria-hidden="true">
            Expand {"⤢"}
          </span>
        </span>
      </button>
    );
  };

  return (
    <section className="gx" style={{ "--ac": p.palette.accent } as React.CSSProperties} aria-label={`${p.title} gallery`}>
      <header className="gx-head">
        <h2 className="mono">The work</h2>
        <span className="mono">
          {flat.length} {flat.length === 1 ? "image" : "images"}
        </span>
      </header>
      <div className="gx-grid">
        {plates.map((pl, k) => (
          <div key={k} className={`gx-plate gx-${pl.type}${pl.flip ? " gx-flip" : ""}`}>
            {pl.shots.map(cell)}
          </div>
        ))}
      </div>
      {open !== null && createPortal(<Lightbox shots={flat} index={open} onClose={() => setOpen(null)} onGo={setOpen} title={p.title} />, document.body)}
    </section>
  );
}
