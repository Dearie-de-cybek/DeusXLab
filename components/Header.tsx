"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TLink } from "./PageTransition";

const NAV = [
  { href: "/#creation", label: "Capabilities" },
  { href: "/work", label: "Work", transition: true },
  { href: "/#method", label: "Method" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const [chapter, setChapter] = useState("Identity");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = (e: Event) => setChapter((e as CustomEvent<string>).detail);
    window.addEventListener("dx:chapter", h);
    return () => window.removeEventListener("dx:chapter", h);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="header">
      <Link href="/" className="brand" aria-label="DeusX Lab home" onClick={() => setOpen(false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="brand-slot" src="/brand/deusx-lockup.png" alt="DeusX" width={756} height={329} />
        <span className="brand-lab">Lab</span>
      </Link>

      <p className="chapter-label" aria-hidden="true">
        <span className="mono">{chapter}</span>
      </p>

      <nav aria-label="Primary" className="nav" data-open={open}>
        {NAV.map((n) =>
          n.transition ? (
            <TLink key={n.href} href={n.href} color="#14110f" onClick={() => setOpen(false)}>
              {n.label}
            </TLink>
          ) : (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>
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
