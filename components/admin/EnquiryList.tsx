"use client";
import { useState, useTransition } from "react";
import type { Enquiry } from "@/lib/schema";
import { deleteEnquiry, setEnquiryHandled } from "@/app/(admin)/admin/actions";

const reach = (e: Enquiry) => {
  if (e.channel === "email") return `mailto:${e.contact}`;
  const digits = e.contact.replace(/[^\d+]/g, "");
  return e.channel === "whatsapp" ? `https://wa.me/${digits.replace(/^\+/, "")}` : `tel:${digits}`;
};
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function EnquiryList({ items }: { items: Enquiry[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ ok: boolean }>) =>
    start(async () => {
      setError("");
      try {
        await fn();
      } catch {
        setError("That did not save. Try again.");
      }
    });

  if (!items.length) return <p className="ad-empty mono">No enquiries yet. They appear here when someone finishes the contact page.</p>;
  return (
    <div className="ad-enq">
      {error && <p className="ad-enq-err mono">{error}</p>}
      {items.map((e) => (
        <article key={e.id} className="ad-enq-item" data-done={e.handled || undefined}>
          <header>
            <h2>
              {e.name}
              {e.company && <span> / {e.company}</span>}
            </h2>
            <p className="mono">{when(e.at)}</p>
          </header>
          <dl>
            <div>
              <dt className="mono">Needs</dt>
              <dd>{e.needs.length ? e.needs.join(", ") : "Not specified"}</dd>
            </div>
            {e.timing && (
              <div>
                <dt className="mono">Timing</dt>
                <dd>{e.timing}</dd>
              </div>
            )}
            <div>
              <dt className="mono">Reach by {e.channel}</dt>
              <dd>
                <a href={reach(e)}>{e.contact}</a>
                {e.bestTime && <span> / best {e.bestTime.toLowerCase()}</span>}
              </dd>
            </div>
            {e.note && (
              <div>
                <dt className="mono">Note</dt>
                <dd className="ad-enq-note">{e.note}</dd>
              </div>
            )}
          </dl>
          <footer>
            <button type="button" className="ad-btn" disabled={pending} onClick={() => run(() => setEnquiryHandled(e.id, !e.handled))}>
              {e.handled ? "Mark as new" : "Mark as handled"}
            </button>
            <button
              type="button"
              className="ad-btn"
              disabled={pending}
              onClick={() => {
                if (confirm(`Delete the enquiry from ${e.name}? This cannot be undone.`)) run(() => deleteEnquiry(e.id));
              }}
            >
              Delete
            </button>
          </footer>
        </article>
      ))}
    </div>
  );
}
