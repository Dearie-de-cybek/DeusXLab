"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { animate } from "motion";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import type { ComponentProps, MouseEvent } from "react";
import { STAR_PATH } from "./Star";

type Go = (href: string, opts: { x: number; y: number; color: string }) => void;
const Ctx = createContext<Go | null>(null);

/**
 * Aperture transition: a circle of the destination's colour opens from the click point,
 * the route changes underneath it, then the circle closes onto the new page.
 * clip-path only, so it stays on the compositor.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const busy = useRef(false);

  const go: Go = useCallback(
    async (href, { x, y, color }) => {
      const el = veil.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!el || reduced || busy.current) {
        router.push(href);
        return;
      }
      busy.current = true;
      pending.current = { x, y };
      el.style.setProperty("--veil", color);
      el.style.visibility = "visible";
      el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
      await animate(el, { clipPath: `circle(${r}px at ${x}px ${y}px)` }, { duration: 0.7, ease: [0.7, 0, 0.2, 1] });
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
    animate(el, { clipPath: to }, { duration: 0.8, delay: 0.12, ease: [0.7, 0, 0.2, 1] }).then(() => {
      el.style.visibility = "hidden";
      busy.current = false;
    });
  }, [pathname]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={veil} className="veil" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="veil-star">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      </div>
    </Ctx.Provider>
  );
}

export function TLink({ href, color = "#14110f", onClick, children, ...rest }: ComponentProps<typeof Link> & { href: string; color?: string }) {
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
