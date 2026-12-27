"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ProjectRecord } from "@/lib/schema";
import { brandFont } from "@/lib/brand-fonts";
import Mark from "./Mark";
import { TLink } from "../PageTransition";
import { ShotFrame, PhoneArt } from "./Device";

const COLS = 7;
/** Each column starts at its own height, and takes the page scroll at its own speed and direction. */
const STAGGER = [0, 0.45, 0.2, 0.65, 0.1, 0.5, 0.3];
const SPEED = [1.5, -1.1, 0.9, -1.5, 1.2, -0.9, 1.1];
const mod = (v: number, m: number) => ((v % m) + m) % m;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The project wall: every capture on one endless surface. Drag it in any direction, or just scroll past and the
 * columns slide against each other. Pointing at a capture lights up everything from that project; pointing at a
 * name below carries the wall to it. With reduced motion it is a plain grid, one tile per project.
 */
export default function Wall({ projects }: { projects: ProjectRecord[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const travel = useRef<(i: number) => void>(null);
  const pan = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const over = useRef(false);
  const dragged = useRef(false);
  const [rows, setRows] = useState(4);
  const [hot, setHot] = useState<number | null>(null);
  const n = projects.length;

  const seen = new Array<number>(n).fill(0);
  const tiles = n
    ? Array.from({ length: rows * COLS }, (_, t) => {
        const col = t % COLS;
        const row = Math.floor(t / COLS);
        const i = (col + row * 3) % n;
        return { col, row, i, k: seen[i]++ };
      })
    : [];

  useEffect(() => {
    const el = stage.current;
    if (!el || !n) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>(".wl-tile"));
    const at = pan.current;
    let w = 0;
    let h = 0;
    let cw = 0;
    let ch = 0;
    let raf = 0;
    let visible = false;
    let down: { x: number; y: number; lx: number; ly: number; id: number } | null = null;
    let vx = 0;
    let vy = 0;

    const fit = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      cw = Math.max(250, Math.min(w * 0.27, 420), w / 5.5);
      ch = cw * 0.95;
      el.style.setProperty("--cw", `${cw}px`);
      // enough rows that a tile only jumps to the other side while it is out of sight
      setRows(Math.max(3, Math.ceil(h / ch) + 1));
    };

    const place = () => {
      const box = el.getBoundingClientRect();
      const drift = ((innerHeight - box.top) / (innerHeight + box.height) - 0.5) * ch;
      for (const node of nodes) {
        const col = Number(node.dataset.col);
        const x = mod(col * cw + at.x, COLS * cw) - cw;
        const y = mod((Number(node.dataset.row) + STAGGER[col]) * ch + at.y + drift * SPEED[col], rows * ch) - ch;
        node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        node.dataset.x = String(x);
        node.dataset.y = String(y);
      }
    };

    const tick = () => {
      if (!down) {
        at.tx += vx + (over.current ? 0 : -0.3);
        at.ty += vy;
        vx *= 0.93;
        vy *= 0.93;
      }
      const dx = at.tx - at.x;
      const dy = at.ty - at.y;
      at.x += dx * 0.12;
      at.y += dy * 0.12;
      // the faster it travels, the further the wall sits back
      el.style.setProperty("--z", String(1 - Math.min(0.1, Math.hypot(dx, dy) / 1500)));
      place();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    travel.current = (i) => {
      let best: { dx: number; dy: number; d: number } | null = null;
      for (const node of nodes) {
        if (Number(node.dataset.i) !== i) continue;
        const dx = w / 2 - (Number(node.dataset.x) + cw / 2);
        const dy = h / 2 - (Number(node.dataset.y) + ch / 2);
        const d = Math.hypot(dx, dy);
        if (!best || d < best.d) best = { dx, dy, d };
      }
      if (!best) return;
      vx = vy = 0;
      at.tx = at.x + best.dx;
      at.ty = at.y + best.dy;
    };

    const start = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragged.current = false;
      vx = vy = 0;
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId };
    };
    const move = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      if (!dragged.current) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return;
        dragged.current = true;
        // captured only once it is a drag, so a plain click still reaches its link
        el.setPointerCapture(down.id);
        el.dataset.drag = "true";
      }
      vx = e.clientX - down.lx;
      // on touch, vertical movement belongs to the page
      vy = e.pointerType === "touch" ? 0 : e.clientY - down.ly;
      at.tx += vx;
      at.ty += vy;
      down.lx = e.clientX;
      down.ly = e.clientY;
    };
    const end = () => {
      down = null;
      delete el.dataset.drag;
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      at.tx -= e.deltaX;
    };

    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", wheel, { passive: false });
    const ro = new ResizeObserver(() => {
      fit();
      place();
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) return;
        // lazy captures parked off the edge would otherwise arrive blank as they slide in
        el.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
        if (!raf) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    fit();
    place();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      el.removeEventListener("wheel", wheel);
    };
  }, [rows, n]);

  const point = (i: number | null) => () => setHot(i);
  const fly = (i: number) => () => {
    setHot(i);
    travel.current?.(i);
  };
  const shown = hot === null ? null : projects[hot];

  return (
    <div
      className="wl"
      onPointerEnter={() => (over.current = true)}
      onPointerLeave={() => {
        over.current = false;
        setHot(null);
      }}
      onFocus={() => (over.current = true)}
      onBlur={() => (over.current = false)}
    >
      <div
        ref={stage}
        className="wl-stage"
        data-hot={hot !== null || undefined}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // the click that ends a drag must not open a project
          if (!dragged.current) return;
          e.preventDefault();
          e.stopPropagation();
          dragged.current = false;
        }}
      >
        {tiles.map(({ col, row, i, k }) => {
          const p = projects[i];
          const shot = p.shots.length ? p.shots[k % p.shots.length] : null;
          return (
            <div key={`${col}-${row}`} className="wl-tile" data-col={col} data-row={row} data-i={i} data-dup={k > 0 || undefined} data-hot={hot === i || undefined}>
              {/* the names below are the accessible links; these are the same destinations */}
              <TLink
                href={`/work/${p.slug}`}
                color={p.palette.bg}
                className="wl-card"
                style={{ "--bg": p.palette.bg, "--fg": p.palette.fg } as React.CSSProperties}
                tabIndex={-1}
                aria-hidden="true"
                draggable={false}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHot(i)}
                onPointerLeave={point(null)}
              >
                <div className="wl-media">{shot ? <ShotFrame shot={shot} p={p} sizes={shot.kind === "phone" ? "(max-width: 760px) 160px, 240px" : "(max-width: 760px) 340px, 520px"} /> : <PhoneArt p={p} />}</div>
                <div className="wl-label">
                  <Mark p={p} />
                  <b style={brandFont(p.fonts?.display)}>{p.title}</b>
                  <span className="mono">{p.industry || p.kind}</span>
                </div>
              </TLink>
            </div>
          );
        })}

        <div className="wl-cap" aria-hidden="true">
          <AnimatePresence mode="wait">
            <motion.div
              key={hot ?? "hint"}
              style={shown ? ({ "--bg": shown.palette.bg } as React.CSSProperties) : undefined}
              data-hint={!shown || undefined}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
            >
              {shown ? (
                <>
                  <p className="wl-name" style={brandFont(shown.fonts?.display)}>
                    {shown.title}
                  </p>
                  <p>{shown.tagline}</p>
                </>
              ) : (
                <p className="mono">Drag to explore, click to open</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <nav className="wl-index" aria-label="Projects">
        {projects.map((p, i) => (
          <TLink
            key={p.slug}
            href={`/work/${p.slug}`}
            color={p.palette.bg}
            className="wl-link"
            data-hot={hot === i || undefined}
            aria-label={`${p.title}: ${p.tagline}`}
            onPointerEnter={fly(i)}
            onPointerLeave={point(null)}
            onFocus={fly(i)}
            onBlur={point(null)}
          >
            <span className="mono">{pad(i + 1)}</span>
            {p.title}
          </TLink>
        ))}
      </nav>
    </div>
  );
}
