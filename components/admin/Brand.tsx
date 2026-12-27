"use client";
import { useState } from "react";
import { contrast, extractPalette, hexToHsl, hslToHex, type Palette } from "@/lib/palette";
import { Field } from "./ui";

const HUES = "conic-gradient(from 90deg, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))";

/** A colour field with a hue and saturation wheel, a lightness slider and the hex code. */
export function WheelField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  const [h, s, l] = hexToHsl(valid ? value : "#000000");
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    const sat = Math.min(1, Math.hypot(x, y) / (r.width / 2));
    // at the ends of lightness every hue is the same colour, so move to the middle
    onChange(hslToHex(hue, sat, l < 0.08 || l > 0.92 ? 0.5 : l));
  };
  const rad = (h * Math.PI) / 180;

  return (
    <Field label={label}>
      <span className="ad-color">
        <button type="button" className="ad-swatch" style={{ background: valid ? value : "#000" }} aria-expanded={open} aria-label={`${label} colour wheel`} onClick={() => setOpen(!open)} />
        <input className="ad-mono" value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} maxLength={7} aria-label={`${label} hex code`} />
      </span>
      {open && (
        <span className="ad-wheelbox">
          <div
            className="ad-wheel"
            style={{ background: `radial-gradient(circle closest-side, #fff, transparent), ${HUES}` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pick(e);
            }}
            onPointerMove={(e) => e.buttons === 1 && pick(e)}
          >
            <i style={{ left: `${50 + Math.cos(rad) * s * 50}%`, top: `${50 + Math.sin(rad) * s * 50}%`, background: value }} />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(l * 100)}
            aria-label={`${label} lightness`}
            style={{ background: `linear-gradient(90deg, #000, ${hslToHex(h, s, 0.5)}, #fff)` }}
            onChange={(e) => onChange(hslToHex(h, s, Number(e.target.value) / 100))}
          />
        </span>
      )}
    </Field>
  );
}

/** Reads colours out of a logo or screenshot in the browser; nothing is applied until asked. */
export function ExtractColours({ sources, onApply }: { sources: { src: string; label: string }[]; onApply: (p: Palette) => void }) {
  const [found, setFound] = useState<Palette | null>(null);
  const [error, setError] = useState("");

  const read = (src: string) => {
    setError("");
    setFound(null);
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      try {
        ctx!.drawImage(im, 0, 0, 96, 96);
        const p = extractPalette(ctx!.getImageData(0, 0, 96, 96).data);
        if (p) setFound(p);
        else setError("That image has no solid colours.");
      } catch {
        setError("This image is on another site that does not allow reading it. Upload a copy instead.");
      }
    };
    im.onerror = () => setError("Could not load that image.");
    im.src = src;
  };

  if (!sources.length) return <p className="ad-field ad-wide mono">Upload a logo or screenshot to extract brand colours from it.</p>;
  return (
    <div className="ad-field ad-wide">
      <span className="mono">Extract brand colours from</span>
      <span className="ad-suggest">
        {sources.slice(0, 7).map((s) => (
          <button type="button" key={s.src} onClick={() => read(s.src)}>
            {s.label}
          </button>
        ))}
      </span>
      {error && <small className="ad-err">{error}</small>}
      {found && (
        <span className="ad-found">
          {(["bg", "fg", "accent", "accent2"] as const).map((k) => (
            <i key={k} style={{ background: found[k] }} title={`${k} ${found[k]}`} />
          ))}
          <button type="button" className="ad-btn" onClick={() => onApply(found)}>
            Apply
          </button>
          {contrast(found.fg, found.bg) < 4.5 && <small className="ad-err">Text contrast is below 4.5:1. Adjust the text colour after applying.</small>}
        </span>
      )}
    </div>
  );
}
