// Regenerates favicon, app icons and the social-share image. Run: node scripts/make-brand-assets.mjs
// The mark is the logo's own vector (components/Star.tsx) filled with its own gradient (public/brand/mark-fill.webp),
// both taken from the supplied Asset 2/3.svg. The share image is cropped from logo.jpg, so the original logo is untouched.
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const MARK = readFileSync("components/Star.tsx", "utf8").match(/STAR_PATH =\s*"([^"]+)"/)[1];
// The gradient raster covers this box in the 100-unit space the mark is drawn in.
const FILL = { x: -13.7, y: -25.35, w: 128.6, h: 160.7 };
const fillPng = (await sharp("public/brand/mark-fill.webp").resize(108, 135).jpeg({ quality: 86, mozjpeg: true }).toBuffer()).toString("base64");

const LIGHT = "#f4f1e8"; // warm paper
const DARK = "#14110f"; // warm ink

/** radius: tile corner radius. scale: how tall the mark stands in the tile. dark: add a dark-mode tile for browsers that honour it. */
const svg = ({ radius = 22, scale = 0.7, dark = false, tile = LIGHT } = {}) => {
  const o = ((1 - scale) * 100) / 2;
  const style = dark ? `<style>.t{fill:${LIGHT}}@media (prefers-color-scheme:dark){.t{fill:${DARK}}}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100">${style}<defs><clipPath id="m"><path d="${MARK}"/></clipPath></defs><rect class="t" width="100" height="100" rx="${radius}" fill="${tile}"/><g transform="translate(${o} ${o}) scale(${scale})"><image clip-path="url(#m)" x="${FILL.x}" y="${FILL.y}" width="${FILL.w}" height="${FILL.h}" preserveAspectRatio="none" xlink:href="data:image/jpeg;base64,${fillPng}"/></g></svg>`;
};

const png = (markup, size) => sharp(Buffer.from(markup), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// Tab icon: scalable, light tile that turns dark in dark mode.
writeFileSync("app/icon.svg", svg({ dark: true }) + "\n");
// Apple and Android want full-bleed squares (the OS rounds them). The maskable one keeps the mark inside the safe zone.
writeFileSync("app/apple-icon.png", await png(svg({ radius: 0, scale: 0.66 }), 180));
writeFileSync("public/icons/icon-192.png", await png(svg(), 192));
writeFileSync("public/icons/icon-512.png", await png(svg(), 512));
writeFileSync("public/icons/maskable-512.png", await png(svg({ radius: 0, scale: 0.52 }), 512));

// favicon.ico: three PNG frames in an ICO container.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((n) => png(svg({ radius: 18, scale: 0.78 }), n)));
const head = Buffer.alloc(6 + 16 * frames.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(frames.length, 4);
let at = head.length;
frames.forEach((f, i) => {
  const o = 6 + 16 * i;
  head[o] = sizes[i];
  head[o + 1] = sizes[i];
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(f.length, o + 8);
  head.writeUInt32LE(at, o + 12);
  at += f.length;
});
writeFileSync("app/favicon.ico", Buffer.concat([head, ...frames]));

// Share image 1200x630: the middle band of the real logo artwork.
const meta = await sharp("logo.jpg").metadata();
const h = Math.round((meta.width * 630) / 1200);
const top = Math.round((meta.height - h) / 2 + meta.height * 0.02);
await sharp("logo.jpg").extract({ left: 0, top, width: meta.width, height: h }).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toFile("public/brand/og.jpg");
console.log("done");
