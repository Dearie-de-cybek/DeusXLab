"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION, REDUCED } from "@/lib/gsap";
import { capabilities } from "@/lib/content";
import { CONTACT_EMAIL } from "@/lib/site";
import { STAR_PATH } from "../Star";

const STATEMENTS = [
  "One team across strategy, design, engineering and integration.",
  "Technical depth is the point, not a footnote.",
  "We stay on the system after it ships.",
];

/**
 * Chapter 6 - Partnership. The star opens as an aperture onto the field, then About, then the contact as a sentence.
 */
export default function Partnership() {
  const root = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");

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
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".pt-open", start: "top top", end: "bottom bottom", scrub: 0.6 } })
          .to(".pt-hole", { scale: 6, rotate: 90, duration: 0.7, ease: "power2.in" }, 0)
          .fromTo(".pt-open-copy", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25 }, 0.55);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const toggle = (n: string) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const sentence = `Hello DeusX. We need help with ${picked.length ? picked.join(", ") : "a technology project"}.\n\nI'm ${name || "[name]"}${company ? " at " + company : ""}. You can reach me at ${email || "[email]"}.${note ? "\n\n" + note : ""}`;
  const href = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(sentence)}` : undefined;

  return (
    <section ref={root} className="pt" data-chapter="partnership" id="contact">
      <div className="pt-open">
        <div className="pt-open-stick">
          <div className="pt-open-copy">
            <p className="mono">06 / Partnership</p>
            <p className="pt-big">Let&rsquo;s build the system.</p>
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
        <p className="mono">About</p>
        {STATEMENTS.map((s) => (
          <p className="pt-statement" key={s}>
            {s}
          </p>
        ))}
      </div>

      <div className="pt-contact">
        <div className="pt-window" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/deusx-lockup.png" alt="" width={756} height={329} />
        </div>

        <form
          className="pt-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (href) window.location.href = href;
          }}
        >
          <p className="mono">Start here</p>
          <p className="pt-sentence">
            We need help with{" "}
            <span className="pt-chips" role="group" aria-label="What do you need help with?">
              {capabilities.map((c) => (
                <button type="button" key={c.id} aria-pressed={picked.includes(c.name)} onClick={() => toggle(c.name)}>
                  {c.name}
                </button>
              ))}
            </span>
          </p>
          <div className="pt-fields">
            <label>
              <span className="mono">Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
            </label>
            <label>
              <span className="mono">Company</span>
              <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
            </label>
            <label>
              <span className="mono">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </label>
            <label className="pt-wide">
              <span className="mono">Anything else</span>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
          </div>
          <button className="pt-send" type="submit" disabled={!href}>
            Send this sentence <span aria-hidden="true">{"→"}</span>
          </button>
          {!href && <p className="mono pt-warn">Contact address not set yet. Add NEXT_PUBLIC_CONTACT_EMAIL.</p>}
        </form>
      </div>

      <footer className="pt-foot">
        <span className="mono">DeusX Lab</span>
        <span className="mono">Ideas become systems. Systems move businesses forward.</span>
      </footer>
    </section>
  );
}
