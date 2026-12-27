import Image from "next/image";
import type { ProjectRecord } from "@/lib/schema";
import type { Shot } from "@/lib/content";
import PlateArt from "./PlateArt";

const host = (u?: string) => (u ? u.replace(/^https?:\/\//, "").replace(/\/$/, "") : "");

/** Widths the screen needs, so a phone is never sent the desktop capture. */
const SIZES = { phone: "(max-width: 760px) 44vw, 300px", wide: "(max-width: 760px) 92vw, (max-width: 1200px) 72vw, 1100px" };

/** One capture. Local files go through the image optimiser; a pasted external address is shown as it is. */
function Pic({ shot, alt, priority, sizes }: { shot: Shot; alt: string; priority?: boolean; sizes: string }) {
  return <Image src={shot.src} alt={alt} width={shot.w} height={shot.h} sizes={sizes} quality={90} priority={priority} loading={priority ? undefined : "lazy"} unoptimized={/^(https?:)?\/\//.test(shot.src)} />;
}

/** A real capture in a quiet frame: a browser bar for desktop, a bezel for phone, nothing for plain. */
export function ShotFrame({ shot, p, priority = false, sizes }: { shot: Shot; p: ProjectRecord; priority?: boolean; sizes?: string }) {
  const alt = shot.caption ? `${p.title} — ${shot.caption}` : `${p.title} (${p.kind}) screenshot`;
  const img = <Pic shot={shot} alt={alt} priority={priority} sizes={sizes ?? (shot.kind === "phone" ? SIZES.phone : SIZES.wide)} />;
  if (shot.kind === "phone")
    return (
      <figure className="dv dv-phone">
        <div className="dv-screen">{img}</div>
      </figure>
    );
  if (shot.kind === "desktop")
    return (
      <figure className="dv dv-desk">
        <div className="dv-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="mono">{host(p.links.live) || host(p.client)}</span>
        </div>
        <div className="dv-screen">{img}</div>
      </figure>
    );
  return (
    <figure className="dv dv-plain">
      <div className="dv-screen">{img}</div>
    </figure>
  );
}

/** Phone frame holding abstract artwork, used only when a project has no captures yet. Labelled so nobody mistakes it for the product. */
export function PhoneArt({ p }: { p: ProjectRecord }) {
  return (
    <figure className="dv dv-phone dv-art">
      <div className="dv-screen" style={{ background: p.palette.bg }}>
        <PlateArt art={p.art} palette={p.palette} className="dv-art-svg" />
        <span className="mono dv-ph">Screens to come</span>
      </div>
    </figure>
  );
}

/**
 * Composes a project's captures according to its layout, so no two neighbouring projects look alike.
 *  landscape: one wide browser frame.   portrait: phones side by side.
 *  bleed: an edge-to-edge screenshot.   stack: a browser frame with a phone overlapping it.
 *  trio: three upright screens.         showcase: a browser frame between two phones.
 */
export default function Composition({ p, priority = false }: { p: ProjectRecord; priority?: boolean }) {
  const desk = p.shots.filter((s) => s.kind !== "phone");
  const phones = p.shots.filter((s) => s.kind === "phone");
  const style = { "--bg": p.palette.bg, "--fg": p.palette.fg, "--ac": p.palette.accent } as React.CSSProperties;

  if (p.shots.length === 0)
    return (
      <div className={`cmp cmp-portrait`} style={style}>
        <PhoneArt p={p} />
        <PhoneArt p={p} />
      </div>
    );

  const layout = p.layout;
  if (layout === "trio") {
    // store art is "plain" but just as upright as a phone capture
    const tall = p.shots.filter((s) => s.kind === "phone" || s.h > s.w * 1.2).slice(0, 3);
    if (tall.length)
      return (
        <div className="cmp cmp-portrait cmp-trio" style={style}>
          {tall.map((s, i) => (
            <ShotFrame key={s.id} shot={s} p={p} priority={priority && i === 0} />
          ))}
        </div>
      );
  }
  if (layout === "showcase" && desk[0] && phones.length)
    return (
      <div className="cmp cmp-showcase" style={style}>
        <ShotFrame shot={desk[0]} p={p} priority={priority} />
        {phones.slice(0, 2).map((s) => (
          <div key={s.id} className="cmp-side">
            <ShotFrame shot={s} p={p} />
          </div>
        ))}
      </div>
    );
  if (layout === "bleed" && (desk[0] || phones[0])) {
    const s = desk[0] ?? phones[0];
    return (
      <div className="cmp cmp-bleed" style={style}>
        <Pic shot={s} alt={s.caption ? `${p.title} — ${s.caption}` : `${p.title} (${p.kind}) screenshot`} priority={priority} sizes="100vw" />
        {desk[0] && phones[0] && (
          <div className="cmp-bleed-phone">
            <ShotFrame shot={phones[0]} p={p} />
          </div>
        )}
      </div>
    );
  }
  if (layout === "portrait") {
    const list = phones.length ? phones.slice(0, 3) : [];
    if (list.length)
      return (
        <div className="cmp cmp-portrait" style={style}>
          {list.map((s, i) => (
            <ShotFrame key={s.id} shot={s} p={p} priority={priority && i === 0} />
          ))}
        </div>
      );
  }
  // landscape gets a phone too when there is one, standing on the other side from a stack
  if ((layout === "stack" || layout === "landscape") && desk[0] && phones[0])
    return (
      <div className={`cmp cmp-stack${layout === "landscape" ? " cmp-flip" : ""}`} style={style}>
        <ShotFrame shot={desk[0]} p={p} priority={priority} />
        <div className="cmp-stack-phone">
          <ShotFrame shot={phones[0]} p={p} />
        </div>
      </div>
    );
  const first = desk[0] ?? phones[0];
  return (
    <div className="cmp cmp-landscape" style={style}>
      <ShotFrame shot={first} p={p} priority={priority} />
    </div>
  );
}
