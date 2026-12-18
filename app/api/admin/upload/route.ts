import { randomBytes } from "node:crypto";
import { currentAdmin } from "@/lib/auth";
import { saveUpload } from "@/lib/store";

export const runtime = "nodejs";

// Vercel caps a request body at 4.5 MB.
const MAX = 4 * 1024 * 1024;
/** SVG is excluded on purpose: it can carry scripts. */
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };

function sniff(b: Buffer) {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(0, 3).toString() === "GIF") return "image/gif";
  if (b.subarray(4, 8).toString() === "ftyp" && /avif|avis/.test(b.subarray(8, 16).toString())) return "image/avif";
  return null;
}

export async function POST(req: Request) {
  const by = await currentAdmin();
  if (!by) return Response.json({ error: "Not signed in." }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Max 4 MB." }, { status: 413 });
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type || !TYPES[type]) return Response.json({ error: "Use JPG, PNG, WebP, AVIF or GIF." }, { status: 415 });
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "image";
  const name = `${base}-${randomBytes(3).toString("hex")}.${TYPES[type]}`;
  try {
    await saveUpload(name, buf, by);
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Could not save the image." }, { status: 502 });
  }
  return Response.json({ url: `/uploads/${name}` });
}
