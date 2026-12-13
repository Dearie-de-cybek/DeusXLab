"use client";
import { useEffect, useRef } from "react";

// The logo's spectral sweep, looped. Cobalt is lifted a little so it still reads on ink.
const STOPS = ["#3a5cf0", "#44dedc", "#eeeac5", "#fbe254", "#f9b11f", "#f22a1b", "#e62091", "#e955c3"];
const SHADES = 48;
const ramp = (() => {
  const rgb = STOPS.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  return Array.from({ length: SHADES }, (_, i) => {
    const x = (i / SHADES) * rgb.length;
    const a = rgb[Math.floor(x)];
    const b = rgb[(Math.floor(x) + 1) % rgb.length];
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (x % 1))).join(" ")})`;
  });
})();

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };
const LOGO_W = 756;
const LOGO_H = 329;

/**
 * The footer signature: the real logo lockup plus "Lab", redrawn as dots. Colour travels through them,
 * the pointer pushes them apart and they spring back. A click or tap bursts them.
 */
export default function Wordmark({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const logo = new Image();
    const pointer = { x: -1e4, y: -1e4 };
    const shades: Dot[][] = Array.from({ length: SHADES }, () => []);
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let step = 4;
    let reach = 80;
    let raf = 0;
    let visible = false;
    let alive = true;
    let metrics: { art: HTMLCanvasElement; capTop: number; capBottom: number; bandRight: number } | null = null;

    /** Finds the cap line and baseline from the "D", and where the lettering ends, so "Lab" can sit beside it. */
    const measure = () => {
      const c = document.createElement("canvas");
      c.width = LOGO_W;
      c.height = LOGO_H;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(logo, 0, 0, LOGO_W, LOGO_H);
      const image = g.getImageData(0, 0, LOGO_W, LOGO_H);
      const a = image.data;
      // Erase specks (the tiny "TM"), which would only show up as stray dots.
      const seen = new Uint8Array(LOGO_W * LOGO_H);
      for (let start = 0; start < seen.length; start++) {
        if (seen[start] || a[start * 4 + 3] <= 128) continue;
        const blob = [start];
        seen[start] = 1;
        for (let k = 0; k < blob.length; k++) {
          const i = blob[k];
          for (const j of [i - 1, i + 1, i - LOGO_W, i + LOGO_W])
            if (j >= 0 && j < seen.length && !seen[j] && a[j * 4 + 3] > 128) {
              seen[j] = 1;
              blob.push(j);
            }
        }
        if (blob.length < 600) for (const i of blob) a[i * 4 + 3] = 0;
      }
      g.putImageData(image, 0, 0);
      const on = (x: number, y: number) => a[(y * LOGO_W + x) * 4 + 3] > 128;
      let capTop = LOGO_H;
      let capBottom = 0;
      for (let y = 0; y < LOGO_H; y++)
        for (let x = 0; x < 90; x++)
          if (on(x, y)) {
            capTop = Math.min(capTop, y);
            capBottom = Math.max(capBottom, y);
          }
      let bandRight = 0;
      for (let y = capTop; y <= capBottom; y++) for (let x = bandRight + 1; x < LOGO_W; x++) if (on(x, y)) bandRight = x;
      return { art: c, capTop, capBottom, bandRight };
    };

    const build = (scatter: boolean) => {
      w = canvas.clientWidth;
      if (!alive || !w || !logo.naturalWidth) return;
      metrics ??= measure();
      const { art, capTop, capBottom, bandRight } = metrics;
      const family = getComputedStyle(canvas).fontFamily;
      const off = document.createElement("canvas");
      const g = off.getContext("2d", { willReadFrequently: true })!;
      g.font = `600 100px ${family}`;
      const m = g.measureText("Lab");
      const size = (100 * (capBottom - capTop)) / m.actualBoundingBoxAscent;
      const labX = bandRight + (capBottom - capTop) * 0.28;
      const total = Math.max(LOGO_W, labX + (m.width * size) / 100);
      // Capped by screen height too, so the whole footer fits under the header.
      const scale = Math.min(w / total, Math.max(120, window.innerHeight * 0.34) / LOGO_H);
      const span = total * scale;
      const left = (w - span) / 2;
      step = Math.max(3.2, span / 190);
      reach = Math.max(56, span * 0.085);
      const pad = 24;
      h = Math.ceil(LOGO_H * scale) + pad * 2;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      off.width = Math.ceil(w);
      off.height = h;
      g.drawImage(art, left, pad, LOGO_W * scale, LOGO_H * scale);
      g.font = `600 ${size * scale}px ${family}`;
      g.fillStyle = "#fff";
      g.textBaseline = "alphabetic";
      g.fillText("Lab", left + labX * scale, pad + capBottom * scale);
      const data = g.getImageData(0, 0, off.width, off.height).data;

      dots = [];
      for (let y = step / 2; y < h; y += step)
        for (let x = step / 2; x < w; x += step)
          if (data[((y | 0) * off.width + (x | 0)) * 4 + 3] > 128) {
            const s = scatter && !reduced ? 1 : 0;
            dots.push({ hx: x, hy: y, x: x + (Math.random() - 0.5) * w * 0.25 * s, y: y + (Math.random() - 0.5) * h * s, vx: 0, vy: 0 });
          }
      draw(performance.now());
    };

    const draw = (now: number) => {
      const time = reduced ? 0 : now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      shades.forEach((s) => (s.length = 0));
      for (const d of dots) {
        const phase = d.hx / w - time * 0.08 + Math.sin(d.hy * 0.018 + time * 1.1) * 0.07;
        shades[Math.floor((((phase % 1) + 1) % 1) * SHADES) % SHADES].push(d);
      }
      const r = step * 0.38;
      const bob = reduced ? 0 : step * 0.45;
      shades.forEach((list, i) => {
        if (!list.length) return;
        ctx.fillStyle = ramp[i];
        ctx.beginPath();
        for (const d of list) {
          const y = d.y + Math.sin(time * 2.2 - d.hx * 0.022) * bob;
          ctx.moveTo(d.x + r, y);
          ctx.arc(d.x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
    };

    const push = (radius: number, power: number) => {
      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > radius) continue;
        const f = (1 - dist / radius) * power;
        d.vx += (dx / dist + (Math.random() - 0.5) * 0.7) * f;
        d.vy += (dy / dist + (Math.random() - 0.5) * 0.7) * f;
      }
    };

    const tick = (now: number) => {
      push(reach, reach * 0.055);
      for (const d of dots) {
        d.vx = (d.vx + (d.hx - d.x) * 0.018) * 0.89;
        d.vy = (d.vy + (d.hy - d.y) * 0.018) * 0.89;
        d.x += d.vx;
        d.y += d.vy;
      }
      draw(now);
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const locate = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
    };
    const down = (e: PointerEvent) => {
      locate(e);
      push(reach * 2.4, reach * 0.22);
    };
    const leave = () => {
      pointer.x = pointer.y = -1e4;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };
    if (!reduced) {
      canvas.addEventListener("pointermove", locate);
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointerleave", leave);
      canvas.addEventListener("pointercancel", leave);
    }

    // The footer is dark: flip the header to light text while the footer is under it, then hand back.
    let under: { theme?: string; path: string } | null = null;
    const root = document.documentElement;
    const head = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !under) {
          under = { theme: root.dataset.theme, path: location.pathname };
          root.dataset.theme = "dark";
        } else if (!e.isIntersecting && under) {
          // A new page sets its own theme, so only restore on the page we changed.
          if (under.path === location.pathname) root.dataset.theme = under.theme;
          under = null;
        }
      },
      // Only the strip behind the header counts.
      { rootMargin: `0px 0px -${Math.max(0, window.innerHeight - 34)}px 0px` },
    );
    head.observe(canvas.closest("footer") ?? canvas);

    // Animate only while on screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(tick);
    });
    const ro = new ResizeObserver(() => {
      if (dots.length && canvas.clientWidth !== w) build(false);
    });

    logo.onload = async () => {
      // "Lab" is set in the site face, so wait for it before sampling.
      await document.fonts?.load(`600 100px ${getComputedStyle(canvas).fontFamily}`).catch(() => {});
      build(true);
      io.observe(canvas);
      ro.observe(canvas);
    };
    logo.src = "/brand/deusx-lockup.png";

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      head.disconnect();
      ro.disconnect();
      logo.onload = null;
      canvas.removeEventListener("pointermove", locate);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, []);

  return <canvas ref={ref} className="sf-mark" role="img" aria-label={label} />;
}
