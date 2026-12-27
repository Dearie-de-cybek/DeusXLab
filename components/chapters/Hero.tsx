"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { SiteContent } from "@/lib/content";
import Star, { STAR_PATH } from "../Star";

const SEEN = "dx-intro-seen";

/**
 * Chapter 1 - Identity.
 * Content is in the DOM at first paint. The intro (about 2s) is skippable by any input and shortened on revisit:
 * the mark opens large, spins into its place as the wordmark is drawn beside it, the lockup swells into the field,
 * then travels to the header slot while the headline rises through masks. Only transform, opacity and clip-path move.
 */
export default function Hero({ text }: { text: SiteContent["hero"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const html = document.documentElement;
      const brand = document.getElementById("brand-slot");
      const lock = root.current?.querySelector<HTMLElement>(".hero-lockup");
      const chrome = Array.from(document.querySelectorAll<HTMLElement>(".nav, .chapter-label, .brand-lab"));
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let seen = false;
      try {
        seen = sessionStorage.getItem(SEEN) === "1";
      } catch {}

      const finish = () => {
        html.classList.remove("anim");
        gsap.set([...q(".hero-line > span"), ".hero-copy", ".hero-cue", lock, brand, ...chrome].filter(Boolean) as gsap.TweenTarget[], { clearProps: "all" });
        if (lock) lock.style.opacity = "0";
      };
      if (reduced || !brand || !lock) {
        finish();
        return;
      }

      const from = lock.getBoundingClientRect();
      const to = brand.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const s = to.width / from.width;

      gsap.set(brand, { opacity: 0 });
      // The drawn star sits exactly over the star in the lockup image, so it only ever turns in place.
      const star = lock.querySelector<SVGElement>("svg");
      const word = lock.querySelector<HTMLElement>("img");
      gsap.set(lock, { opacity: 1 });
      gsap.set(star, { scale: 0.35, rotate: -90, opacity: 0, transformOrigin: "50% 50%" });
      gsap.set(word, { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(chrome, { opacity: 0, y: -8 });
      // y: 0 drops the pixel offset GSAP reads from the pre-paint CSS, which would otherwise hold the line down until the end.
      gsap.set(q(".hero-line > span"), { y: 0, yPercent: 108 });
      gsap.set([".hero-copy", ".hero-cue"], { opacity: 0, y: 24 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          try {
            sessionStorage.setItem(SEEN, "1");
          } catch {}
          finish();
        },
      });

      const k = seen ? 0.45 : 1;
      // Two movements with a rest between them. The name is written and the star turns into place as one;
      // then the mark travels to the header, the star making a quarter turn over exactly that distance.
      tl.to(word, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 * k, ease: "power2.inOut" })
        .to(star, { opacity: 1, scale: 1, rotate: 0, duration: 0.55 * k, ease: "power3.out" }, "<")
        .to(lock, { x: dx, y: dy, scale: s, duration: 0.85 * k, ease: "power3.inOut" }, ">0.35")
        .to(star, { rotate: 90, duration: 0.85 * k, ease: "power3.inOut" }, "<")
        .to(brand, { opacity: 1, duration: 0.01 }, "<0.8")
        .to(q(".hero-line > span"), { yPercent: 0, duration: 1.0 * k, stagger: 0.09, ease: "expo.out" }, "<-0.35")
        .to(chrome, { opacity: 1, y: 0, duration: 0.6 * k, stagger: 0.05 }, "<0.3")
        .to([".hero-copy", ".hero-cue"], { opacity: 1, y: 0, duration: 0.7 * k, stagger: 0.1 }, "<0.15");

      const skip = () => tl.timeScale(8);
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("keydown", skip, { once: true });
      window.addEventListener("wheel", skip, { once: true, passive: true });
      const safety = window.setTimeout(() => tl.progress(1), 5000);

      return () => {
        window.clearTimeout(safety);
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
        window.removeEventListener("wheel", skip);
        html.classList.remove("anim");
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero" data-chapter="identity" id="identity">
      <div className="hero-shade" aria-hidden="true" />

      <div className="hero-lockup" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/deusx-lockup.png" alt="" width={756} height={329} />
        <svg viewBox="0 0 91.8 100" preserveAspectRatio="none">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      </div>

      <h1 className="hero-title" aria-label={text.headline.join(" ")}>
        {text.headline.map((line, i) => (
          <span className="hero-line" key={i} aria-hidden="true">
            <span className={i === 1 ? "is-bold" : undefined}>{line}</span>
          </span>
        ))}
      </h1>

      <p className="hero-copy">{text.copy}</p>

      <a className="hero-cue" href="#possibility" aria-label="Continue to the next chapter">
        <span className="mono">{text.cue}</span>
        <Star className="star-cue" />
      </a>
    </section>
  );
}
