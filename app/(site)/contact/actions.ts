"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { CHANNELS, type Channel, type Enquiry } from "@/lib/schema";
import { getEnquiries, saveEnquiries } from "@/lib/store";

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

/** Five enquiries an hour per address is plenty for a person and awkward for a script. Per server process. */
function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 5) return true;
  hits.set(key, [...recent, now]);
  return false;
}

export async function submitEnquiry(input: EnquiryInput): Promise<Result> {
  if (input.website) return { ok: true };
  const h = await headers();
  const who = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(who)) return { ok: false, error: "That is a lot of messages in a short time. Please try again a little later." };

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
  try {
    const all = await getEnquiries();
    await saveEnquiries([enquiry, ...all].slice(0, MAX_STORED));
  } catch {
    return { ok: false, error: "We could not save that just now. Please try again, or email us directly." };
  }
  return { ok: true };
}
