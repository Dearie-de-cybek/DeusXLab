/** Brand colours from a logo or screenshot, and the colour maths the wheel needs. Pure, so it can be tested. */
export type Palette = { bg: string; fg: string; accent: string; accent2: string };

export const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

export function hslToHex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return toHex(f(0), f(8), f(4));
}

const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const apart = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));

/**
 * From RGBA pixel data: the background is the most common colour; the accents are the strongest saturated colours
 * that differ from it; the text is a near-white or near-black tint of the background, whichever reads better.
 */
export function extractPalette(data: ArrayLike<number>): Palette | null {
  const bins = new Map<number, [number, number, number, number]>();
  for (let i = 0; i + 3 < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const bin = bins.get(key) ?? [0, 0, 0, 0];
    bin[0] += data[i];
    bin[1] += data[i + 1];
    bin[2] += data[i + 2];
    bin[3]++;
    bins.set(key, bin);
  }
  if (!bins.size) return null;
  const colours = [...bins.values()].map(([r, g, b, n]) => ({ hex: toHex(r / n, g / n, b / n), n })).sort((a, b) => b.n - a.n);
  const bg = colours[0].hex;
  const vivid = colours
    .map((c) => {
      const [, s, l] = hexToHsl(c.hex);
      return { hex: c.hex, score: Math.sqrt(c.n) * s * (1 - Math.abs(2 * l - 1)) };
    })
    .filter((c) => c.score > 0 && apart(c.hex, bg) > 60)
    .sort((a, b) => b.score - a.score);
  const [h, s] = hexToHsl(bg);
  const light = hslToHex(h, Math.min(s, 0.3), 0.96);
  const dark = hslToHex(h, Math.min(s, 0.3), 0.08);
  const fg = contrast(light, bg) >= contrast(dark, bg) ? light : dark;
  const accent = vivid[0]?.hex ?? fg;
  const accent2 = vivid.find((c) => apart(c.hex, accent) > 80)?.hex ?? fg;
  return { bg, fg, accent, accent2 };
}
