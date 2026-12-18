"use client";
import { useState } from "react";
import type { Capability } from "@/lib/content";

/** "We need help with ..." enquiry: composes one sentence and hands it to the visitor's mail app. */
export default function ContactForm({ email: CONTACT_EMAIL, capabilities }: { email: string; capabilities: Capability[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");

  const toggle = (n: string) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const sentence = `Hello DeusX. We need help with ${picked.length ? picked.join(", ") : "a technology project"}.\n\nI'm ${name || "[name]"}${company ? " at " + company : ""}. You can reach me at ${email || "[email]"}.${note ? "\n\n" + note : ""}`;
  const href = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(sentence)}` : undefined;

  return (
    <form
      className="pt-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (href) window.location.href = href;
      }}
    >
      <p className="mono">Start here</p>
      <p className="pt-sentence">
        We need help with{" "}
        <span className="pt-chips" role="group" aria-label="What do you need help with?">
          {capabilities.map((c) => (
            <button type="button" key={c.id} aria-pressed={picked.includes(c.name)} onClick={() => toggle(c.name)}>
              {c.name}
            </button>
          ))}
        </span>
      </p>
      <div className="pt-fields">
        <label>
          <span className="mono">Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
        <label>
          <span className="mono">Company</span>
          <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
        </label>
        <label>
          <span className="mono">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label className="pt-wide">
          <span className="mono">Anything else</span>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
      <button className="pt-send" type="submit" disabled={!href}>
        Send this sentence <span aria-hidden="true">{"→"}</span>
      </button>
      {!href && <p className="mono pt-warn">Contact address not set yet. Set it in the CRM under Site.</p>}
    </form>
  );
}
