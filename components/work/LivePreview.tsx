"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectRecord } from "@/lib/schema";

const SIZE = { desktop: { w: 1440, h: 900 }, phone: { w: 390, h: 800 } };
type Mode = keyof typeof SIZE;

/**
 * The real site, running inside the page. Nothing of it is fetched until the reader asks: until then this is the
 * capture with a button. The frame is laid out at a true desktop or phone width and scaled to fit.
 */
export default function LivePreview({ p }: { p: ProjectRecord }) {
  const [mode, setMode] = useState<Mode>("desktop");
  const [on, setOn] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const url = p.embed ?? "";
  const { w, h } = SIZE[mode];
  const poster = p.shots.find((s) => (mode === "phone" ? s.kind === "phone" : s.kind === "desktop"));

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / w);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  // a phone reader starts on the phone layout
  useEffect(() => {
    if (window.matchMedia("(max-width: 599px)").matches) setMode("phone");
  }, []);

  if (!url) return null;
  const pick = (m: Mode) => {
    setMode(m);
    setLoaded(false);
  };

  return (
    <section className="lv" aria-labelledby="lv-h">
      <header className="lv-head">
        <h2 className="mono" id="lv-h">
          Live, running now
        </h2>
        <div className="lv-modes" role="group" aria-label="Preview width">
          {(["desktop", "phone"] as const).map((m) => (
            <button key={m} type="button" className="mono" aria-pressed={mode === m} onClick={() => pick(m)}>
              {m}
            </button>
          ))}
        </div>
        <a className="mono" href={url} target="_blank" rel="noopener noreferrer">
          Open in new tab <span aria-hidden="true">{"↗"}</span>
        </a>
      </header>
      <div className={`lv-window lv-${mode}`}>
        <div className="lv-view" ref={box} style={{ aspectRatio: `${w} / ${h}` }}>
          {on && scale > 0 && (
            <iframe
              key={mode}
              src={url}
              title={`${p.title} live website`}
              width={w}
              height={h}
              style={{ transform: `scale(${scale})` }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setLoaded(true)}
            />
          )}
          {!loaded && (
            <div className="lv-poster">
              {poster && <Image src={poster.src} alt="" fill sizes="(max-width: 760px) 92vw, 1200px" quality={90} />}
              <button type="button" onClick={() => setOn(true)} disabled={on}>
                {on ? "Loading the site…" : "Open live preview"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
