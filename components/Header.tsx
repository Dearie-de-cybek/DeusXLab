"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TLink } from "./PageTransition";
import type { NavLink } from "@/lib/schema";

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");

export default function Header({ nav: NAV }: { nav: NavLink[] }) {
  const [chapter, setChapter] = useState("Identity");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  useEffect(() => {
    const h = (e: Event) => setChapter((e as CustomEvent<string>).detail);
    window.addEventListener("dx:chapter", h);
    return () => window.removeEventListener("dx:chapter", h);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="header" data-scrolled={(scrolled && !open) || undefined}>
      <TLink href="/" className="brand" aria-label="DeusX Lab home" onClick={() => setOpen(false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="brand-slot" src="/brand/deusx-lockup.png" alt="DeusX" width={756} height={329} />
        <span className="brand-lab">Lab</span>
      </TLink>

      <p className="chapter-label" aria-hidden="true">
        <span className="mono">{chapter}</span>
      </p>

      <nav aria-label="Primary" className="nav" data-open={open}>
        {NAV.map((n) =>
          isExternal(n.href) ? (
            <a key={n.id} href={n.href} target={n.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ) : n.transition ? (
            <TLink key={n.id} href={n.href} aria-current={current(n.href)} onClick={() => setOpen(false)}>
              {n.label}
            </TLink>
          ) : (
            <Link key={n.id} href={n.href} aria-current={current(n.href)} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ),
        )}
      </nav>

      <button className="menu-btn" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
        <span />
        <span />
      </button>
    </header>
  );
}
