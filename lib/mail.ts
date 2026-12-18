/** Sends a contact enquiry through Resend. Server only. */
import type { Enquiry } from "./schema";

// Resend accepts a sender only on the verified domain; `send.` is just its bounce subdomain.
const FROM = "DeusX Lab <enquiries@deusxlab.com>";

export async function sendEnquiry(e: Enquiry, env: Record<string, string | undefined> = process.env, fetcher: typeof fetch = fetch): Promise<boolean> {
  const key = env.RESEND_API_KEY;
  const to = (env.CONTACT_TO_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const from = env.CONTACT_FROM_EMAIL || FROM;
  if (!key || !to.length || !/@(send\.)?deusxlab\.com>?$/i.test(from)) return false;
  // Plain text only, so nothing a visitor types is interpreted as markup.
  const text = [
    `Name: ${e.name}`,
    `Company: ${e.company || "-"}`,
    `Reach by: ${e.channel} ${e.contact}`,
    `Best time: ${e.bestTime || "-"}`,
    `Start: ${e.timing || "-"}`,
    `Needs: ${e.needs.join(", ") || "-"}`,
    "",
    e.note || "(no message)",
    "",
    `Sent ${e.at}`,
  ].join("\n");
  const res = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to,
      subject: `Website enquiry from ${e.name}`.replace(/\s+/g, " "),
      text,
      ...(e.channel === "email" ? { reply_to: e.contact } : {}),
    }),
  });
  if (!res.ok) console.error(`Resend rejected an enquiry with status ${res.status}.`);
  return res.ok;
}
