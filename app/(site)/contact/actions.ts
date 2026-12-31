"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { CHANNELS, type Channel, type Enquiry } from "@/lib/schema";
import { sendEnquiry } from "@/lib/mail";
import { enquiriesStored, getContent, getEnquiries, getProjects, saveEnquiries } from "@/lib/store";
import { askBrief, BRIEF_MAX, BRIEF_MIN, type Brief } from "@/lib/brief";

export type EnquiryInput = {
  needs: string[];
  note: string;
  timing: string;
  name: string;
  company: string;
  channel: Channel;
  contact: string;
  bestTime: string;
  /** Honeypot: people leave it empty, scripts fill it in. */
  website?: string;
};
type Result = { ok: true } | { ok: false; error: string };

const str = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").slice(0, max).trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_STORED = 500;
const hits = new Map<string, number[]>();
const FAILED = "We could not send that just now. Please try again, or email us directly.";

/** Counts one use of `key` and says whether it has had `max` in the past hour. Per server process. */
function limited(key: string, max: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= max) return true;
  hits.set(key, [...recent, now]);
  return false;
}

/** The caller's address as the host reports it, for rate limits. */
async function caller() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
}

/** Sorts a description into the form's choices. Its counters are separate, so it cannot use up real enquiries. */
export async function draftBrief(description: string): Promise<{ ok: true; brief: Brief } | { ok: false; error: string }> {
  const text = String(description ?? "").slice(0, BRIEF_MAX).trim();
  if (text.length < BRIEF_MIN) return { ok: false, error: "Tell us a little more first." };
  const who = await caller();
  if (limited(`brief:${who}`, 5) || limited("brief:everyone", 60)) return { ok: false, error: "That is a lot in a short time. Carry on by hand." };
  const [{ capabilities }, projects] = await Promise.all([getContent(), getProjects()]);
  const brief = await askBrief(text, { capabilities, projects });
  return brief ? { ok: true, brief } : { ok: false, error: "We could not sort that just now. Carry on by hand." };
}

export async function submitEnquiry(input: EnquiryInput): Promise<Result> {
  if (input.website) return { ok: true };
  const channel = CHANNELS.includes(input.channel) ? input.channel : "email";
  const contact = str(input.contact, 120);
  const valid = channel === "email" ? EMAIL.test(contact) : contact.replace(/\D/g, "").length >= 7;
  const name = str(input.name, 80);
  if (!name) return { ok: false, error: "Please tell us your name." };
  if (!valid) return { ok: false, error: channel === "email" ? "That email address does not look right." : "That phone number does not look right." };

  const enquiry: Enquiry = {
    id: randomUUID(),
    at: new Date().toISOString(),
    needs: (Array.isArray(input.needs) ? input.needs : []).slice(0, 9).map((n) => str(n, 80)).filter(Boolean),
    note: String(input.note ?? "").slice(0, 1500).trim(),
    timing: str(input.timing, 60),
    name,
    company: str(input.company, 80),
    channel,
    contact,
    bestTime: str(input.bestTime, 40),
    handled: false,
  };
  if ((enquiry.note.match(/https?:\/\//gi)?.length ?? 0) > 3) return { ok: false, error: "Please send fewer links in your message." };

  // Five an hour per address is plenty for a person; the total also caps scripts that rotate addresses.
  const who = await caller();
  if (limited(who, 5) || limited("everyone", 30)) return { ok: false, error: "That is a lot of messages in a short time. Please try again a little later." };

  try {
    if (process.env.RESEND_API_KEY || !enquiriesStored()) {
      if (!(await sendEnquiry(enquiry))) return { ok: false, error: FAILED };
    } else {
      // Local development without a Resend key: keep it in the gitignored data/enquiries.json.
      const all = await getEnquiries();
      await saveEnquiries([enquiry, ...all].slice(0, MAX_STORED));
    }
  } catch {
    return { ok: false, error: FAILED };
  }
  return { ok: true };
}
