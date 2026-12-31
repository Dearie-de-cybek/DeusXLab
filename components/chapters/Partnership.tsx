"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import { STAR_PATH } from "../Star";
import dynamic from "next/dynamic";
import WhenNear from "../WhenNear";
import type { SiteContent } from "@/lib/content";

const ContactStudio = dynamic(() => import("../contact/ContactStudio"), { ssr: false });

/**
 * Chapter 7 - Partnership. The star opens as an aperture onto the field, then About, then the contact as a sentence.
 */
export default function Partnership({ email: CONTACT_EMAIL, content, ai }: { email: string; content: SiteContent; ai: boolean }) {
  const { partnership: text, statements, capabilities } = content;
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED, motion: MOTION }, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.set(".pt-hole", { svgOrigin: "50 50", scale: 6 });
          return;
        }
        gsap.set(".pt-hole", { svgOrigin: "50 50", scale: 0.3 });
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".pt-open", start: "top top", end: "bottom bottom", scrub: 0.35 } })
          .to(".pt-hole", { scale: 6, rotate: 90, duration: 0.7, ease: "power2.in" }, 0)
          .fromTo(".pt-open-copy", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25 }, 0.55);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="pt" data-chapter="partnership" id="contact">
      <div className="pt-open">
        <div className="pt-open-stick">
          <div className="pt-open-copy">
            <p className="mono">{text.kicker}</p>
            <h2 className="pt-big">{text.headline}</h2>
          </div>
          <svg className="pt-ink" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <mask id="pt-mask">
                <rect width="100" height="100" fill="white" />
                <path className="pt-hole" d={STAR_PATH} fill="black" />
              </mask>
            </defs>
            <rect width="100" height="100" fill="#14110f" mask="url(#pt-mask)" />
          </svg>
        </div>
      </div>

      <div className="pt-about" id="about">
        <p className="mono pt-about-label">{text.aboutLabel}</p>
        <ol className="pt-statements">
          {statements.map((s, i) => (
            <li key={s}>
              <span className="mono" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="pt-statement">{s}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* The same one-question flow as /contact, so the two cannot drift apart. */}
      <WhenNear className="pt-contact ct ct-embed">
        <ContactStudio
          email={CONTACT_EMAIL}
          ai={ai}
          capabilities={capabilities}
          intro={
            <div className="pt-window" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/deusx-lockup.png" alt="" width={756} height={329} loading="lazy" />
            </div>
          }
        />
      </WhenNear>
    </section>
  );
}
