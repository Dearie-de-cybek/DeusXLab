import type { ArtKind, Project } from "@/lib/content";

type P = Project["palette"];
const W = 800;
const H = 1000;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Round so server and browser trig results serialise identically (avoids hydration mismatches). */
const r2 = (n: number) => Math.round(n * 100) / 100;

function Horizon({ c }: { c: P }) {
  const hills = [
    { y: 600, a: 70, f: 0.006, o: 0.2 },
    { y: 690, a: 60, f: 0.009, o: 0.32 },
    { y: 790, a: 50, f: 0.012, o: 0.5 },
    { y: 890, a: 40, f: 0.016, o: 0.8 },
  ];
  return (
    <>
      <circle cx="560" cy="430" r="150" fill={c.accent2} opacity="0.85" />
      {hills.map((h, i) => {
        const d = range(81)
          .map((k) => {
            const x = k * 10;
            const y = r2(h.y + Math.sin(x * h.f + i * 1.7) * h.a);
            return `${k === 0 ? "M" : "L"}${x} ${y}`;
          })
          .join("");
        return <path key={i} d={`${d}L${W} ${H}L0 ${H}Z`} fill={c.fg} opacity={h.o} />;
      })}
      {range(5).map((i) => (
        <line key={i} x1="60" x2={W - 60} y1={140 + i * 26} y2={140 + i * 26} stroke={c.fg} strokeOpacity="0.35" />
      ))}
    </>
  );
}

function Graticule({ c }: { c: P }) {
  return (
    <>
      {range(9).map((i) => (
        <ellipse key={`m${i}`} cx={W / 2} cy={H / 2} rx={30 + i * 44} ry={300} fill="none" stroke={c.accent} strokeOpacity="0.5" />
      ))}
      {range(7).map((i) => (
        <ellipse key={`p${i}`} cx={W / 2} cy={170 + i * 110} rx={340} ry={14 + Math.abs(3 - i) * 4} fill="none" stroke={c.accent} strokeOpacity="0.4" />
      ))}
      <circle cx={W / 2} cy={H / 2} r="6" fill={c.accent2} />
      <line x1={W / 2 - 40} x2={W / 2 + 40} y1={H / 2} y2={H / 2} stroke={c.accent2} strokeWidth="2" />
      <line x1={W / 2} x2={W / 2} y1={H / 2 - 40} y2={H / 2 + 40} stroke={c.accent2} strokeWidth="2" />
    </>
  );
}

function Facade({ c }: { c: P }) {
  const lit = new Set([2, 5, 6, 9, 14, 17, 18, 22]);
  return (
    <>
      <rect x="90" y="250" width="620" height="540" fill={c.fg} opacity="0.08" />
      {range(24).map((i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        return (
          <rect
            key={i}
            x={130 + col * 100}
            y={290 + row * 120}
            width="56"
            height="76"
            fill={lit.has(i) ? c.accent : c.fg}
            opacity={lit.has(i) ? 0.95 : 0.12}
          />
        );
      })}
      <rect x="90" y="790" width="620" height="6" fill={c.accent2} />
      {range(12).map((i) => (
        <rect key={i} x={90 + i * 52} y={800 + (i % 2) * 52} width="52" height="52" fill={c.fg} opacity={i % 2 ? 0.1 : 0.04} />
      ))}
    </>
  );
}

function Wave({ c }: { c: P }) {
  return (
    <>
      {range(41).map((i) => {
        const h = r2(40 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 520);
        return <rect key={i} x={60 + i * 17.5} y={H / 2 - h / 2} width="9" height={h} fill={i === 27 ? c.accent2 : c.accent} opacity={i === 27 ? 1 : 0.35 + (i % 5) * 0.12} />;
      })}
      <circle cx={60 + 27 * 17.5 + 4.5} cy={H / 2 + 290} r="9" fill={c.accent2} />
    </>
  );
}

function Route({ c }: { c: P }) {
  const pts: [number, number][] = [
    [120, 820],
    [250, 700],
    [210, 540],
    [370, 470],
    [480, 560],
    [600, 420],
    [560, 270],
    [680, 180],
  ];
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");
  return (
    <>
      {range(9).map((i) => (
        <path
          key={i}
          d={`M${-40 + i * 6} ${300 + i * 70} C ${200 + i * 20} ${180 + i * 60}, ${420 - i * 10} ${520 + i * 40}, ${860} ${380 + i * 70}`}
          fill="none"
          stroke={c.fg}
          strokeOpacity="0.14"
        />
      ))}
      <path d={d} fill="none" stroke={c.accent} strokeWidth="5" strokeLinejoin="round" strokeDasharray="2 14" strokeLinecap="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 14 : 8} fill={i === pts.length - 1 ? c.accent2 : c.accent} />
      ))}
    </>
  );
}

function Contour({ c }: { c: P }) {
  return (
    <>
      {range(26).map((i) => {
        const y = 120 + i * 32;
        const d = range(41)
          .map((k) => {
            const x = k * 20;
            return `${k ? "L" : "M"}${x} ${r2(y + Math.sin(k * 0.5 + i * 0.3) * (8 + i * 0.6))}`;
          })
          .join("");
        return <path key={i} d={d} fill="none" stroke={i === 12 ? c.accent2 : c.accent} strokeOpacity={i === 12 ? 1 : 0.2 + (i % 4) * 0.12} strokeWidth={i === 12 ? 3 : 1.4} />;
      })}
    </>
  );
}

const ART: Record<ArtKind, (p: { c: P }) => React.ReactElement> = {
  horizon: Horizon,
  graticule: Graticule,
  facade: Facade,
  wave: Wave,
  route: Route,
  contour: Contour,
};

/** Abstract placeholder artwork in each project's own colour world. Replaced by real captures when supplied. */
export default function PlateArt({ art, palette, className }: { art: ArtKind; palette: P; className?: string }) {
  const Art = ART[art];
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={W} height={H} fill={palette.bg} />
      <Art c={palette} />
    </svg>
  );
}
