/** Rules for the live previews: which addresses may be framed, and whether a site will allow it. */

/** The address as it may be framed or fetched: https on a public host name. Anything else is an empty string. */
export function embedAddress(value: unknown) {
  const s = String(value ?? "").trim().slice(0, 400);
  if (!s) return "";
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
  } catch {
    return "";
  }
  const host = url.hostname.toLowerCase();
  const isIp = /^[\d.]+$/.test(host) || host.startsWith("[");
  if (url.protocol !== "https:" || url.username || url.password || url.port || isIp) return "";
  if (!host.includes(".") || /\.(local|localhost|internal|home|lan|test)$/.test(host)) return "";
  return url.href;
}

/** Why a response with these headers cannot be shown in a frame on another site, or an empty string if it can. */
export function frameBlocker(headers: Headers, ourHost = "www.deusxlab.com") {
  const ancestors = (headers.get("content-security-policy") ?? "").match(/frame-ancestors([^;,]*)/i)?.[1];
  if (ancestors !== undefined) {
    const sources = ancestors.trim().split(/\s+/);
    const allowed = sources.some((s) => s === "*" || s === "https:" || s === ourHost || s === `https://${ourHost}`);
    // frame-ancestors, when present, is what browsers obey; X-Frame-Options is then ignored.
    return allowed ? "" : `Its Content-Security-Policy allows frames from: ${sources.join(" ") || "nobody"}.`;
  }
  const xfo = headers.get("x-frame-options");
  return xfo ? `It sends X-Frame-Options: ${xfo}.` : "";
}

/**
 * Asks the site itself whether it may be shown inside one of our pages. Every redirect hop is checked again, so
 * an address cannot lead somewhere private.
 */
export async function checkFrame(address: string, init: RequestInit = { cache: "no-store" }): Promise<{ ok: boolean; message: string; refused?: boolean }> {
  let url = embedAddress(address);
  if (!url) return { ok: false, message: "Use a public https address." };
  try {
    for (let hop = 0; hop < 4; hop++) {
      const res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(8000) });
      const to = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
      if (to) {
        url = embedAddress(new URL(to, url).href);
        if (!url) return { ok: false, message: "It redirects to an address that cannot be used." };
        continue;
      }
      if (!res.ok) return { ok: false, message: `The site answered ${res.status}.` };
      const blocker = frameBlocker(res.headers);
      return blocker ? { ok: false, refused: true, message: `Cannot be embedded. ${blocker}` } : { ok: true, message: "This site can be embedded." };
    }
    return { ok: false, message: "Too many redirects." };
  } catch {
    return { ok: false, message: "The site did not answer." };
  }
}
