"use client";
import { useEffect, useRef } from "react";

/** Adds data-in once the element enters the viewport. CSS does the motion; reduced-motion shows everything at once. */
export default function Reveal({ as: Tag = "div", className = "", delay = 0, style, children, ...rest }: { as?: React.ElementType; className?: string; delay?: number; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      el.dataset.in = "true";
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.in = "true";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`rv ${className}`} {...rest} style={{ "--d": `${delay}ms`, ...style } as React.CSSProperties}>
      {children}
    </Tag>
  );
}
