// Regenerates favicon, app icons and the social-share image. Run: node scripts/make-brand-assets.mjs
// The star is the logo's own path (components/Star.tsx). The share image is cropped from logo.jpg, so the original logo is untouched.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const STAR = "M50 0C53 29 71 47 100 50C71 53 53 71 50 100C47 71 29 53 0 50C29 47 47 29 50 0Z";
const INK = "#14110f";
const SWEEP = [
  ["0", "#022bc5"],
  ["0.22", "#44dedc"],
  ["0.42", "#fbe254"],
  ["0.58", "#f9b11f"],
  ["0.72", "#f22a1b"],
  ["0.88", "#e62091"],
  ["1", "#e955c3"],
];
const stops = SWEEP.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");

/** radius: corner radius of the tile in 100-unit space. scale: how much of the tile the star fills. */
const svg = ({ radius = 22, scale = 0.74 } = {}) => {
  const s = scale, off = (1 - s) * 50;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient></defs><rect width="100" height="100" rx="${radius}" fill="${INK}"/><path transform="translate(${off} ${off}) scale(${s})" d="${STAR}" fill="url(#g)"/></svg>`;
};

const png = (markup, size) => sharp(Buffer.from(markup), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// Tab icon: scalable, rounded tile.
writeFileSync("app/icon.svg", svg() + "\n");
// Apple and Android want full-bleed squares (the OS rounds them). The maskable one keeps the star inside the safe zone.
writeFileSync("app/apple-icon.png", await png(svg({ radius: 0, scale: 0.7 }), 180));
writeFileSync("public/icons/icon-192.png", await png(svg(), 192));
writeFileSync("public/icons/icon-512.png", await png(svg(), 512));
writeFileSync("public/icons/maskable-512.png", await png(svg({ radius: 0, scale: 0.56 }), 512));

// favicon.ico: three PNG frames in an ICO container.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((n) => png(svg({ radius: 18, scale: 0.8 }), n)));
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
