"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { animate } from "motion";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import type { ComponentProps, MouseEvent } from "react";
import { STAR_PATH } from "./Star";

type Go = (href: string, opts: { x: number; y: number; color?: string }) => void;

const FIELD = 'url("/brand/field-poster.webp") center / cover';
/** The veil is painted in the destination's own background, as project links do with their palette. */
const surfaceOf = (path: string) => {
  if (path === "/" || path === "/method") return { veil: FIELD, star: "var(--paper)", fill: 0 };
  if (path === "/products") return { veil: "var(--ink)", star: "var(--paper)", fill: 1 };
  return { veil: "var(--paper)", star: "var(--ink)", fill: 1 };
};
const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 > 0.62;
};
const EASE = [0.7, 0, 0.2, 1] as const;
const Ctx = createContext<Go | null>(null);

/**
 * Aperture transition: a circle of the destination's colour opens from the click point,
 * the route changes underneath it, then the circle closes onto the new page.
 * The star spins in as the circle opens and spins away as it closes.
 * clip-path only, so it stays on the compositor.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const star = useRef<SVGSVGElement>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const busy = useRef(false);

  const go: Go = useCallback(
    async (href, { x, y, color }) => {
      const el = veil.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const url = new URL(href, location.href);
      // Same page: the veil would never close. Hash link: the scroll-to-top after it would lose the anchor.
      if (!el || reduced || busy.current || url.pathname === location.pathname || url.hash) {
        router.push(href);
        return;
      }
      busy.current = true;
      pending.current = { x, y };
      const s = color ? { veil: color, star: isLight(color) ? "var(--ink)" : "var(--paper)", fill: 0 } : surfaceOf(url.pathname);
      el.style.setProperty("--veil", s.veil);
      el.style.setProperty("--veil-ink", s.star);
      el.style.setProperty("--veil-fill", String(s.fill));
      el.style.visibility = "visible";
      el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
      if (star.current) animate(star.current, { rotate: [-180, 0], scale: [0, 1] }, { duration: 0.6, delay: 0.2, ease: "backOut" });
      await animate(el, { clipPath: `circle(${r}px at ${x}px ${y}px)` }, { duration: 0.8, ease: EASE });
      router.push(href);
    },
    [router],
  );

  useEffect(() => {
    const el = veil.current;
    const p = pending.current;
    if (!el || !p) return;
    pending.current = null;
    window.scrollTo(0, 0);
    const r = Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)) + 40;
    const to = `circle(0px at ${innerWidth / 2}px ${innerHeight / 2}px)`;
    el.style.clipPath = `circle(${r}px at ${innerWidth / 2}px ${innerHeight / 2}px)`;
    if (star.current) animate(star.current, { rotate: 180, scale: 0 }, { duration: 0.7, delay: 0.12, ease: EASE });
    animate(el, { clipPath: to }, { duration: 0.8, delay: 0.12, ease: EASE }).then(() => {
      el.style.visibility = "hidden";
      busy.current = false;
    });
  }, [pathname]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={veil} className="veil" aria-hidden="true">
        <svg ref={star} viewBox="0 0 100 100" className="veil-star">
          <defs>
            <clipPath id="veil-mark">
              <path d={STAR_PATH} />
            </clipPath>
          </defs>
          <path d={STAR_PATH} fill="currentColor" />
          {/* the logo's own gradient, where the veil is a plain surface */}
          <image className="veil-fill" href="/brand/mark-fill.webp" x="-13.7" y="-25.35" width="128.6" height="160.7" preserveAspectRatio="none" clipPath="url(#veil-mark)" />
        </svg>
      </div>
    </Ctx.Provider>
  );
}

export function TLink({ href, color, onClick, children, ...rest }: ComponentProps<typeof Link> & { href: string; color?: string }) {
  const go = useContext(Ctx);
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !go) return;
        e.preventDefault();
        go(href, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2, color });
      }}
    >
      {children}
    </Link>
  );
}
