import type { ProjectRecord } from "@/lib/schema";
import type { Shot } from "@/lib/content";
import PlateArt from "./PlateArt";

const host = (u?: string) => (u ? u.replace(/^https?:\/\//, "").replace(/\/$/, "") : "");

/** A real capture in a quiet frame: a browser bar for desktop, a bezel for phone, nothing for plain. */
export function ShotFrame({ shot, p, priority = false, sizes }: { shot: Shot; p: ProjectRecord; priority?: boolean; sizes?: string }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={shot.src} alt={shot.caption || `${p.title} screenshot`} width={shot.w} height={shot.h} loading={priority ? "eager" : "lazy"} decoding="async" sizes={sizes} />
  );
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
function PhoneArt({ p }: { p: ProjectRecord }) {
  return (
    <figure className="dv dv-phone dv-art">
      <div className="dv-screen" style={{ background: p.palette.bg }}>
        <PlateArt art={p.art} palette={p.palette} className="dv-art-svg" />
        <span className="mono dv-ph">Screens to come</span>
      </div>
    </figure>
  );
}

/** Ids of the captures a project's composition already shows, so galleries do not repeat them. */
export function usedShotIds(p: ProjectRecord): string[] {
  const desk = p.shots.filter((s) => s.kind !== "phone");
  const phones = p.shots.filter((s) => s.kind === "phone");
  if (p.layout === "portrait" && phones.length) return phones.slice(0, 3).map((s) => s.id);
  if (p.layout === "stack" && desk[0] && phones[0]) return [desk[0].id, phones[0].id];
  const first = desk[0] ?? phones[0];
  return first ? [first.id] : [];
}

/**
 * Composes a project's captures according to its layout, so no two neighbouring projects look alike.
 *  landscape: one wide browser frame.   portrait: phones side by side.
 *  bleed: an edge-to-edge screenshot.   stack: a browser frame with a phone overlapping it.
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
  if (layout === "bleed" && (desk[0] || phones[0])) {
    const s = desk[0] ?? phones[0];
    return (
      <div className="cmp cmp-bleed" style={style}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.src} alt={s.caption || `${p.title} screenshot`} width={s.w} height={s.h} loading={priority ? "eager" : "lazy"} decoding="async" />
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
  if (layout === "stack" && desk[0] && phones[0])
    return (
      <div className="cmp cmp-stack" style={style}>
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
