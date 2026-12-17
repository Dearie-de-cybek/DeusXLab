"use client";
import { useEffect, useRef } from "react";

/**
 * One body of dots that takes a different shape for each capability, in the same dot language as the footer
 * wordmark. Change `shape` and the dots travel to the new figure. They scatter from the pointer.
 */

const SIZE = 400; // drawing space of the figures
const GAP = 10; // dot grid

type G = CanvasRenderingContext2D;
const rr = (g: G, x: number, y: number, w: number, h: number, r: number, fill = true) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) g.fill();
  else g.stroke();
};
const line = (g: G, ...p: number[]) => {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
const disc = (g: G, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};

// Same order as `capabilities`.
const SHAPES: ((g: G) => void)[] = [
  // Enterprise systems: separate modules wired into one.
  (g) => {
    const at = [70, 200, 330];
    at.forEach((v) => {
      line(g, 70, v, 330, v);
      line(g, v, 70, v, 330);
    });
    at.forEach((x) => at.forEach((y) => rr(g, x - 34, y - 34, 68, 68, 12)));
  },
  // Applied AI: a core directing a ring of agents.
  (g) => {
    g.lineWidth = 12;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const [x, y] = [200 + Math.cos(a) * 148, 200 + Math.sin(a) * 148];
      line(g, 200, 200, x, y);
      disc(g, x, y, 38);
    }
    g.globalCompositeOperation = "destination-out";
    disc(g, 200, 200, 92);
    g.globalCompositeOperation = "source-over";
    disc(g, 200, 200, 62);
    g.lineWidth = 12;
    g.beginPath();
    g.arc(200, 200, 100, 0, Math.PI * 2);
    g.stroke();
  },
  // Creative: a frame of film with a play mark.
  (g) => {
    rr(g, 25, 70, 350, 260, 18, false);
    for (let x = 50; x <= 330; x += 56) {
      rr(g, x, 90, 26, 24, 4);
      rr(g, x, 286, 26, 24, 4);
    }
    g.beginPath();
    g.moveTo(160, 140);
    g.lineTo(270, 200);
    g.lineTo(160, 260);
    g.closePath();
    g.fill();
  },
  // Robotics and edge: a chip and its pins.
  (g) => {
    for (let v = 130; v <= 270; v += 47) {
      line(g, v, 40, v, 100);
      line(g, v, 300, v, 360);
      line(g, 40, v, 100, v);
      line(g, 300, v, 360, v);
    }
    rr(g, 100, 100, 200, 200, 16, false);
    rr(g, 150, 150, 100, 100, 10);
  },
  // Cloud and servers: a rack.
  (g) => {
    [60, 160, 260].forEach((y) => {
      rr(g, 45, y, 310, 80, 14, false);
      disc(g, 90, y + 40, 15);
      disc(g, 135, y + 40, 15);
      line(g, 210, y + 40, 320, y + 40);
    });
  },
  // Compute: a gauge at the top of its range.
  (g) => {
    g.lineWidth = 36;
    g.beginPath();
    g.arc(200, 230, 160, Math.PI * 0.85, Math.PI * 2.15);
    g.stroke();
    g.lineWidth = 24;
    line(g, 200, 230, 292, 150);
    disc(g, 200, 230, 36);
    g.lineWidth = 14;
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (0.85 + (1.3 * i) / 6);
      line(g, 200 + Math.cos(a) * 95, 230 + Math.sin(a) * 95, 200 + Math.cos(a) * 118, 230 + Math.sin(a) * 118);
    }
  },
  // FinTech: money going out and coming back, around a coin.
  (g) => {
    g.lineWidth = 26;
    [0, Math.PI].forEach((o) => {
      g.beginPath();
      g.arc(200, 200, 145, o + 0.35, o + Math.PI - 0.25);
      g.stroke();
      const a = o + Math.PI - 0.25;
      const [x, y] = [200 + Math.cos(a) * 145, 200 + Math.sin(a) * 145];
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48);
      g.lineTo(x - Math.cos(a) * 48, y - Math.sin(a) * 48);
      g.lineTo(x - Math.sin(a) * 66, y + Math.cos(a) * 66);
      g.closePath();
      g.fill();
    });
    disc(g, 200, 200, 70);
    g.globalCompositeOperation = "destination-out";
    rr(g, 190, 160, 20, 80, 4);
  },
  // Advisory and security: a shield, checked.
  (g) => {
    g.beginPath();
    g.moveTo(200, 30);
    g.lineTo(345, 85);
    g.bezierCurveTo(345, 240, 290, 325, 200, 375);
    g.bezierCurveTo(110, 325, 55, 240, 55, 85);
    g.closePath();
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 34;
    line(g, 130, 195, 180, 248, 275, 140);
  },
  // The DeusX star: the figure at rest, after the last capability. Used by the contact page.
  (g) => {
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(200, 24);
    g.quadraticCurveTo(214, 186, 376, 200);
    g.quadraticCurveTo(214, 214, 200, 376);
    g.quadraticCurveTo(186, 214, 24, 200);
    g.quadraticCurveTo(186, 186, 200, 24);
    g.closePath();
    g.fill();
    g.stroke();
  },
];

type P = { x: number; y: number };
let cache: P[][] | null = null;

/** Samples every figure onto the dot grid, ordered by angle so dots sweep round between figures. */
function points(): P[][] {
  if (cache) return cache;
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  cache = SHAPES.map((draw) => {
    g.save();
    g.clearRect(0, 0, SIZE, SIZE);
    g.fillStyle = g.strokeStyle = "#000";
    g.lineWidth = 14;
    g.lineCap = g.lineJoin = "round";
    draw(g);
    g.restore();
    const a = g.getImageData(0, 0, SIZE, SIZE).data;
    const out: P[] = [];
    for (let y = GAP / 2; y < SIZE; y += GAP) for (let x = GAP / 2; x < SIZE; x += GAP) if (a[(y * SIZE + x) * 4 + 3] > 128) out.push({ x, y });
    const key = (p: P) => Math.atan2(p.y - 200, p.x - 200) * 1000 + Math.hypot(p.x - 200, p.y - 200);
    return out.sort((m, n) => key(m) - key(n));
  });
  return cache;
}

type Dot = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number; on: number; h: number };

/** `color="spectrum"` paints each dot from the logo's sweep, and the sweep keeps moving. */
const BANDS = 36;
const STOPS: [number, number, number][] = [
  [0x02, 0x2b, 0xc5], // cobalt
  [0x44, 0xde, 0xdc], // cyan
  [0xfb, 0xe2, 0x54], // yellow
  [0xf9, 0xb1, 0x1f], // amber
  [0xf2, 0x2a, 0x1b], // red
  [0xe6, 0x20, 0x91], // magenta
  [0xe9, 0x55, 0xc3], // pink
  [0x02, 0x2b, 0xc5], // back to cobalt, so it loops without a seam
];
const SPECTRUM = Array.from({ length: BANDS }, (_, i) => {
  const at = (i / BANDS) * (STOPS.length - 1);
  const k = Math.floor(at);
  const f = at - k;
  const [r, g, b] = STOPS[k].map((v, c) => Math.round(v + (STOPS[k + 1][c] - v) * f));
  return `rgb(${r} ${g} ${b})`;
});

export default function DotFigure({ shape, color, className = "" }: { shape: number; color: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const api = useRef<(shape: number, color: string) => void>(null);
  const first = useRef({ shape, color });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sets = points();
    const total = Math.max(...sets.map((s) => s.length));
    const dots: Dot[] = Array.from({ length: total }, () => ({ x: Math.random() * SIZE, y: Math.random() * SIZE, vx: 0, vy: 0, tx: 200, ty: 200, r: 0, on: 0, h: 0 }));
    const pointer = { x: -1e4, y: -1e4 };
    const buckets: Dot[][] = Array.from({ length: BANDS }, () => []);
    let ink = first.current.color;
    let raf = 0;
    let visible = false;
    let scale = 1;
    let ox = 0;
    let oy = 0;
    let dpr = 1;

    const aim = (i: number) => {
      const set = sets[i % sets.length];
      dots.forEach((d, k) => {
        // Spread a smaller figure evenly over the body; the spare dots shrink away inside it.
        const j = Math.floor((k * set.length) / total);
        const used = k === 0 || j !== Math.floor(((k - 1) * set.length) / total);
        d.tx = set[j].x;
        d.ty = set[j].y;
        // where this dot sits along the sweep: diagonally across the figure
        d.h = ((set[j].x * 0.65 + set[j].y * 0.35) / SIZE) * BANDS * 0.9;
        d.on = used ? 1 : 0;
        if (reduced) {
          d.x = d.tx;
          d.y = d.ty;
          d.r = d.on;
        }
      });
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      const spectrum = ink === "spectrum";
      const shift = spectrum && !reduced ? t * 5 : 0;
      for (const list of buckets) list.length = 0;
      for (const d of dots) {
        if (d.r < 0.04) continue;
        // one colour at a time keeps it to a handful of fills; the sweep slides along as time passes
        buckets[spectrum ? Math.floor((((d.h + shift) % BANDS) + BANDS) % BANDS) : 0].push(d);
      }
      buckets.forEach((list, i) => {
        if (!list.length) return;
        ctx.fillStyle = spectrum ? SPECTRUM[i] : ink;
        ctx.beginPath();
        for (const d of list) {
          // A signal ripples out from the centre.
          const pulse = reduced ? 1 : 1 + 0.3 * Math.sin(t * 3 - Math.hypot(d.tx - 200, d.ty - 200) * 0.045);
          const r = GAP * 0.36 * d.r * pulse;
          ctx.moveTo(d.x + r, d.y);
          ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
    };

    const tick = (now: number) => {
      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 70) {
          const f = (1 - dist / 70) * 3.2;
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        d.vx = (d.vx + (d.tx - d.x) * 0.028) * 0.82;
        d.vy = (d.vy + (d.ty - d.y) * 0.028) * 0.82;
        d.x += d.vx;
        d.y += d.vy;
        d.r += (d.on - d.r) * 0.12;
      }
      draw(now);
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scale = Math.min(w, h) / SIZE;
      ox = (w - SIZE * scale) / 2;
      oy = (h - SIZE * scale) / 2;
      draw(performance.now());
    };

    api.current = (i, c) => {
      ink = c;
      aim(i);
      if (!raf) draw(performance.now());
    };

    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - b.left - ox) / scale;
      pointer.y = (e.clientY - b.top - oy) / scale;
    };
    const leave = () => {
      pointer.x = pointer.y = -1e4;
    };
    if (!reduced) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
      canvas.addEventListener("pointercancel", leave);
    }

    aim(first.current.shape);
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, []);

  useEffect(() => {
    first.current = { shape, color };
    api.current?.(shape, color);
  }, [shape, color]);

  return <canvas ref={ref} className={`dotfig ${className}`} aria-hidden="true" />;
}
