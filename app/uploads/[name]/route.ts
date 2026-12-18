import { isAdmin } from "@/lib/auth";
import { readUpload } from "@/lib/store";

export const runtime = "nodejs";
const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

/** Serves files saved by the CRM from /data/uploads. Name is whitelisted, so no path traversal. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const m = /^[a-z0-9-]+\.(jpg|png|webp|avif|gif)$/.exec(name);
  if (!m) return new Response("Not found", { status: 404 });
  const headers = { "Content-Type": MIME[m[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" };
  const live = await readUpload(name);
  if (live) return new Response(new Uint8Array(live), { headers });
  // Uploaded but not yet published: only the signed-in admin may see it.
  const draft = (await isAdmin()) ? await readUpload(name, true) : null;
  if (draft) return new Response(new Uint8Array(draft), { headers: { ...headers, "Cache-Control": "private, no-store" } });
  return new Response("Not found", { status: 404 });
}
