"use client";
import { useEffect, useRef, useState } from "react";

/** Mounts its children only when the reader is about to scroll to them, so their code is not part of first load. */
export default function WhenNear({ children, className, margin = "900px" }: { children: React.ReactNode; className?: string; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);

  return (
    <div ref={ref} className={className}>
      {near ? children : null}
    </div>
  );
}
