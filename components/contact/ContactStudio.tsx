"use client";
import { trackContactSubmitted } from "@/lib/analytics";
import { useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { Capability } from "@/lib/content";
import { TIMING, UNSURE, type Channel } from "@/lib/schema";
import type { Brief } from "@/lib/brief";
import { draftBrief, submitEnquiry } from "@/app/(site)/contact/actions";
import DotFigure from "../DotFigure";
import { TLink } from "../PageTransition";

const BEST = ["Mornings", "Afternoons", "Evenings", "Any time"];
const CHANNEL: Record<Channel, { label: string; type: string; auto: string; hint: string; verb: string }> = {
  email: { label: "Email", type: "email", auto: "email", hint: "you@company.com", verb: "write to" },
  phone: { label: "Phone call", type: "tel", auto: "tel", hint: "+234 800 000 0000", verb: "call" },
  whatsapp: { label: "WhatsApp", type: "tel", auto: "tel", hint: "+234 800 000 0000", verb: "message" },
};
const pad = (n: number) => String(n).padStart(2, "0");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Step = "needs" | "note" | "timing" | "name" | "reach" | "time" | "review" | "done";

/**
 * The contact page as a conversation: one question at a time, answers build a brief on the left, and the dot
 * figure there turns into whatever the visitor says they need. Sent answers are saved for the CRM (see contact/actions.ts).
 */
export default function ContactStudio({ intro, email, capabilities, ai = false }: { intro: React.ReactNode; email: string; capabilities: Capability[]; ai?: boolean }) {
  const STAR = capabilities.length; // the resting figure in DotFigure
  const [step, setStep] = useState<Step>("needs");
  const [needs, setNeeds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [timing, setTiming] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [channel, setChannel] = useState<Channel | null>(null);
  const [contact, setContact] = useState("");
  const [bestTime, setBestTime] = useState("");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sorting, setSorting] = useState(false);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [sortNote, setSortNote] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const current = useRef<Step>("needs");
  const moved = useRef(false);

  const first = name.trim().split(/\s+/)[0] ?? "";
  const order: Step[] = ["needs", "note", "timing", "name", "reach", ...(channel && channel !== "email" ? (["time"] as Step[]) : []), "review"];
  const at = order.indexOf(step);

  const go = (to: Step) => {
    moved.current = true;
    current.current = to;
    setError("");
    setStep(to);
  };
  const next = () => go(order[Math.min(order.length - 1, at + 1)]);
  const back = () => go(order[Math.max(0, at - 1)]);
  const later = (fn: () => void) => window.setTimeout(fn, 220);

  const lastNeed = needs.filter((n) => n !== UNSURE).at(-1);
  const shape = step === "done" || !lastNeed ? STAR : Math.max(0, capabilities.findIndex((c) => c.name === lastNeed));

  const toggle = (n: string) =>
    setNeeds((cur) => (n === UNSURE ? (cur.includes(UNSURE) ? [] : [UNSURE]) : cur.includes(n) ? cur.filter((x) => x !== n) : [...cur.filter((x) => x !== UNSURE), n]));

  /** Fills the form from the visitor's own words. Their picks stay; the model only adds to them. */
  const sort = async () => {
    setSorting(true);
    setSortNote("");
    setBrief(null);
    try {
      const r = await draftBrief(note);
      if (!r.ok) setSortNote(r.error);
      else if (current.current === "needs") {
        setBrief(r.brief);
        setNeeds((cur) => {
          const all = [...new Set([...cur, ...r.brief.needs])];
          return all.length > 1 ? all.filter((n) => n !== UNSURE) : all;
        });
        setTiming((cur) => cur || r.brief.timing);
        const picked = r.brief.needs.map((n) => capabilities.find((c) => c.name === n)?.short ?? n).join(", ");
        setSortNote(`Picked: ${picked}.${r.brief.timing ? ` Start: ${r.brief.timing.toLowerCase()}.` : ""} Change anything, then continue.`);
      }
    } catch {
      setSortNote("That did not work. Carry on by hand.");
    }
    setSorting(false);
  };

  const reachOk = () => (channel === "email" ? EMAIL.test(contact.trim()) : contact.replace(/\D/g, "").length >= 7);

  const send = async () => {
    if (!channel) return;
    setSending(true);
    setError("");
    try {
      const r = await submitEnquiry({ needs, note, timing, name, company, channel, contact, bestTime, website: trap });
      if (r.ok) {
        if (!trap) trackContactSubmitted();
        go("done");
      } else setError(r.error);
    } catch {
      setError("Something went wrong sending that. Please try again.");
    }
    setSending(false);
  };

  const ledger: [string, string][] = [
    ["Need", needs.map((n) => capabilities.find((c) => c.name === n)?.short ?? n).join(", ")],
    ["Start", timing],
    ["Name", [name.trim(), company.trim()].filter(Boolean).join(", ")],
    ["Reach you", channel && contact.trim() ? `${CHANNEL[channel].label}: ${contact.trim()}` : ""],
    ["Best time", bestTime],
  ];
  const mailto = email ? `mailto:${email}?subject=${encodeURIComponent("New project enquiry")}` : "";
  const review: [string, string, Step][] = [
    ["Need", needs.join(", "), "needs"],
    ["About it", note || "Nothing added", "note"],
    ["Start", timing || "Not said", "timing"],
    ["Name", [name.trim(), company.trim()].filter(Boolean).join(", "), "name"],
    ["Reach you", channel ? `${CHANNEL[channel].label}: ${contact.trim()}` : "", "reach"],
    ...(channel && channel !== "email" ? ([["Best time", bestTime || "Not said", "time"]] as [string, string, Step][]) : []),
  ];

  const actions = (opts: { ok: boolean; label?: string; skip?: boolean }) => (
    <div className="ct-actions">
      {at > 0 && step !== "done" && (
        <button type="button" className="ct-back mono" onClick={back}>
          {"←"} Back
        </button>
      )}
      <button className="pt-send ct-next" type="submit" disabled={!opts.ok}>
        {opts.skip ? "Skip this" : (opts.label ?? "Continue")} <span aria-hidden="true">{"→"}</span>
      </button>
    </div>
  );

  const body = () => {
    switch (step) {
      case "needs":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus>
              What do you need <em>help with?</em>
            </h2>
            <p className="ct-hint">Choose as many as you like.</p>
            <div className="ct-grid" role="group" aria-labelledby="ct-q">
              {capabilities.map((c, i) => (
                <button type="button" key={c.id} className="ct-opt" aria-pressed={needs.includes(c.name)} onClick={() => toggle(c.name)}>
                  <span className="mono">{pad(i + 1)}</span>
                  {c.name}
                </button>
              ))}
              <button type="button" className="ct-opt ct-unsure" aria-pressed={needs.includes(UNSURE)} onClick={() => toggle(UNSURE)}>
                <span className="mono">??</span>
                {UNSURE}
              </button>
            </div>
            {ai && (
              <div className="ct-ai">
                <label className="ct-field">
                  <span className="mono">Or describe it in your own words</span>
                  <textarea rows={3} value={note} maxLength={1500} onChange={(e) => setNote(e.target.value)} aria-describedby="ct-ai-note" />
                </label>
                <button type="button" className="ct-ai-go mono" onClick={sort} disabled={sorting || note.trim().length < 12}>
                  {sorting ? "Sorting" : "Sort it for me"}
                </button>
                <p id="ct-ai-note" className="ct-ai-small">
                  The button sends this text to Google&rsquo;s Gemini to sort it. Leave out private details. <a href="/privacy" target="_blank" rel="noopener">
                    Privacy
                  </a>
                </p>
                <p className="ct-ai-status" role="status">
                  {sortNote}
                </p>
                {brief && brief.projects.length > 0 && (
                  <p className="ct-ai-small">
                    Close to this:{" "}
                    {brief.projects.map((p, i) => (
                      <span key={p.slug}>
                        {i > 0 && ", "}
                        <a href={`/work/${p.slug}`} target="_blank" rel="noopener">
                          {p.title}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            )}
            {actions({ ok: needs.length > 0 })}
          </>
        );
      case "note":
        return (
          <>
            <h2 className="ct-q" id="ct-q">
              Tell us a little <em>about it.</em>
            </h2>
            <p className="ct-hint">A line or two is plenty. Leave it blank if you would rather talk it through.</p>
            {brief?.question && (
              <p className="ct-ai-ask">
                <span className="mono">One question</span>
                {brief.question}
              </p>
            )}
            <label className="ct-field">
              <span className="sr-only">About your project</span>
              <textarea data-focus rows={5} value={note} maxLength={1500} onChange={(e) => setNote(e.target.value)} aria-labelledby="ct-q" />
            </label>
            {actions({ ok: true, skip: !note.trim() })}
          </>
        );
      case "timing":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus>
              When would you like <em>to start?</em>
            </h2>
            <div className="ct-list" role="radiogroup" aria-labelledby="ct-q">
              {TIMING.map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={timing === t}
                  className="ct-opt"
                  onClick={() => {
                    setTiming(t);
                    later(() => go("name"));
                  }}
                >
                  {t}
                  <span aria-hidden="true">{"→"}</span>
                </button>
              ))}
            </div>
            {actions({ ok: Boolean(timing), label: "Continue" })}
          </>
        );
      case "name":
        return (
          <>
            <h2 className="ct-q" id="ct-q">
              What should we <em>call you?</em>
            </h2>
            <div className="ct-fields">
              <label className="ct-field">
                <span className="mono">Your name</span>
                <input data-focus value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              </label>
              <label className="ct-field">
                <span className="mono">Company or project (optional)</span>
                <input value={company} maxLength={80} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
              </label>
            </div>
            {actions({ ok: name.trim().length > 0 })}
          </>
        );
      case "reach":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus={!channel || undefined}>
              {first ? `Nice to meet you, ${first}.` : "Nice to meet you."} <em>Where can we reach you?</em>
            </h2>
            <div className="ct-list ct-channels" role="radiogroup" aria-labelledby="ct-q">
              {(Object.keys(CHANNEL) as Channel[]).map((c) => (
                <button
                  type="button"
                  key={c}
                  role="radio"
                  aria-checked={channel === c}
                  className="ct-opt"
                  onClick={() => {
                    if (channel !== c) setContact("");
                    setChannel(c);
                    setError("");
                  }}
                >
                  {CHANNEL[c].label}
                </button>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {channel && (
                <motion.label key={channel} className="ct-field" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <span className="mono">{channel === "email" ? "Your email" : channel === "phone" ? "Your phone number" : "Your WhatsApp number"}</span>
                  <input
                    data-focus
                    type={CHANNEL[channel].type}
                    inputMode={channel === "email" ? "email" : "tel"}
                    autoComplete={CHANNEL[channel].auto}
                    placeholder={CHANNEL[channel].hint}
                    value={contact}
                    maxLength={120}
                    onChange={(e) => setContact(e.target.value)}
                    aria-invalid={Boolean(error) || undefined}
                    aria-describedby={error ? "ct-err" : undefined}
                  />
                </motion.label>
              )}
            </AnimatePresence>
            {error && (
              <p id="ct-err" className="ct-err mono" role="alert">
                {error}
              </p>
            )}
            {actions({ ok: Boolean(channel) && contact.trim().length > 0 })}
          </>
        );
      case "time":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus>
              When is best to <em>{channel ? CHANNEL[channel].verb : "reach"} you?</em>
            </h2>
            <div className="ct-list" role="radiogroup" aria-labelledby="ct-q">
              {BEST.map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={bestTime === t}
                  className="ct-opt"
                  onClick={() => {
                    setBestTime(t);
                    later(() => go("review"));
                  }}
                >
                  {t}
                  <span aria-hidden="true">{"→"}</span>
                </button>
              ))}
            </div>
            {actions({ ok: Boolean(bestTime) })}
          </>
        );
      case "review":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus>
              Here is what <em>we will send.</em>
            </h2>
            <dl className="ct-review">
              {review.map(([k, v, to]) => (
                <div key={k}>
                  <dt className="mono">{k}</dt>
                  <dd>{v}</dd>
                  <button type="button" className="mono" onClick={() => go(to)} aria-label={`Change ${k.toLowerCase()}`}>
                    Change
                  </button>
                </div>
              ))}
            </dl>
            <input className="ct-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
            {error && (
              <p className="ct-err mono" role="alert">
                {error}
              </p>
            )}
            {actions({ ok: !sending, label: sending ? "Sending" : "Send it" })}
            {mailto && (
              <p className="ct-hint">
                Rather email? <a href={mailto}>{email}</a>
              </p>
            )}
          </>
        );
      case "done":
        return (
          <>
            <h2 className="ct-q" id="ct-q" tabIndex={-1} data-focus>
              Thank you{first ? `, ${first}` : ""}. <em>We have it.</em>
            </h2>
            <p className="ct-hint">
              We will {channel ? CHANNEL[channel].verb : "reach"} you on {contact.trim()}
              {bestTime && bestTime !== "Any time" ? `, ${bestTime.toLowerCase()}` : ""}.
            </p>
            <div className="ct-actions">
              <TLink href="/work" className="pt-send ct-next">
                See our work <span aria-hidden="true">{"→"}</span>
              </TLink>
            </div>
          </>
        );
    }
  };

  return (
    <>
      <div className="ct-left">
        {intro}
        <div className="ct-panel" aria-hidden="true">
          <div className="ct-figbox">
            <DotFigure shape={shape} color="spectrum" className="ct-fig" />
          </div>
          <dl className="ct-ledger">
            {ledger.map(([k, v]) => (
              <div key={k} data-filled={Boolean(v) || undefined}>
                <dt className="mono">{k}</dt>
                <dd>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={v || "none"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                      {v || "Not given"}
                    </motion.span>
                  </AnimatePresence>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="ct-flow" aria-label="Start a project">
        {step !== "done" && (
          <div className="ct-progress">
            <p className="mono">
              {pad(at + 1)} / {pad(order.length)}
            </p>
            <div className="ct-bar" aria-hidden="true">
              {order.map((s, i) => (
                <i key={s} data-on={i <= at || undefined} />
              ))}
            </div>
          </div>
        )}
        <MotionConfig reducedMotion="user">
          <AnimatePresence mode="wait" initial={false}>
            <motion.form
              key={step}
              ref={form}
              className="ct-step"
              noValidate
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={() => {
                if (!moved.current || !form.current) return;
                form.current.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
                // A long first step can leave the next question above the screen on a phone.
                const top = form.current.getBoundingClientRect().top;
                if (top < 100) window.scrollBy({ top: top - 140 });
              }}
              onSubmit={(e) => {
                e.preventDefault();
                if (step === "review") send();
                else if (step === "reach") {
                  if (!reachOk()) setError(channel === "email" ? "That email address does not look right." : "That number does not look right.");
                  else next();
                } else if (step !== "done") next();
              }}
            >
              {body()}
            </motion.form>
          </AnimatePresence>
        </MotionConfig>
      </section>
    </>
  );
}
