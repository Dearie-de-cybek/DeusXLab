"use client";
import { useCallback, useEffect, useId, useState, useTransition } from "react";
import { uid } from "@/lib/schema";

/** Editable document with dirty tracking, a guarded unload, and a save wrapper. */
export function useDoc<T>(initial: T) {
  const [doc, setDoc] = useState<T>(initial);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const update = useCallback((fn: (d: T) => T) => {
    setDoc((d) => fn(d));
    setDirty(true);
    setError("");
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const save = (run: (d: T) => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      const r = await run(doc);
      if (r.ok) {
        setDirty(false);
        setSavedAt(new Date());
        after?.();
      } else setError(r.error ?? "Could not save.");
    });

  return { doc, update, dirty, savedAt, error, pending, save };
}

export function SaveBar({ dirty, savedAt, error, pending, onSave, extra }: { dirty: boolean; savedAt: Date | null; error: string; pending: boolean; onSave: () => void; extra?: React.ReactNode }) {
  const status = error ? error : pending ? "Saving" : dirty ? "Unsaved changes" : savedAt ? `Saved ${savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "No changes";
  return (
    <div className="ad-savebar" data-dirty={dirty} data-error={Boolean(error)} role="status" aria-live="polite">
      <span className="mono ad-status">
        <i aria-hidden="true" />
        {status}
      </span>
      <span className="ad-savebar-actions">
        {extra}
        <button type="button" className="ad-btn ad-btn-primary" onClick={onSave} disabled={pending || !dirty}>
          {pending ? "Saving" : "Save"}
        </button>
      </span>
    </div>
  );
}

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`ad-field${wide ? " ad-wide" : ""}`}>
      <span className="mono">{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

type TextProps = { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; wide?: boolean; type?: string; maxLength?: number; mono?: boolean };
export function Text({ label, value, onChange, hint, placeholder, wide, type = "text", maxLength, mono }: TextProps) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input className={mono ? "ad-mono" : undefined} type={type} value={value} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Area({ label, value, onChange, hint, rows = 3, maxLength }: { label: string; value: string; onChange: (v: string) => void; hint?: string; rows?: number; maxLength?: number }) {
  return (
    <Field label={label} hint={hint} wide>
      <textarea rows={rows} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      {maxLength && (
        <small className="ad-count" data-over={value.length > maxLength * 0.9}>
          {value.length}/{maxLength}
        </small>
      )}
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="ad-toggle">
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
        <span />
      </button>
      <label htmlFor={id}>
        {label}
        {hint && <small>{hint}</small>}
      </label>
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <span className="ad-color">
        <input type="color" aria-label={`${label} picker`} value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} />
        <input className="ad-mono" value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} maxLength={7} />
      </span>
    </Field>
  );
}

/** One uploaded image, such as a logo. */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <Field label={label}>
      <span className="ad-color">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img className="ad-logo" src={value} alt="" />}
        <input
          type="file"
          aria-label={label}
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setErr("");
            try {
              onChange(await upload(file));
            } catch (x) {
              setErr(x instanceof Error ? x.message : "Upload failed.");
            } finally {
              setBusy(false);
            }
          }}
        />
        {value && (
          <button type="button" className="ad-btn" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </span>
      {err && <small className="ad-err">{err}</small>}
    </Field>
  );
}

/** Layouts as small drawings. Each block is a screen: wide is a browser, tall is a phone. */
const SKETCH: Record<string, [number, number, number, number][]> = {
  landscape: [[8, 8, 48, 32]],
  portrait: [[14, 8, 16, 34], [34, 4, 16, 34]],
  bleed: [[0, 0, 64, 48]],
  stack: [[4, 8, 46, 30], [44, 16, 15, 30]],
  trio: [[6, 8, 15, 32], [25, 8, 15, 32], [44, 8, 15, 32]],
  showcase: [[2, 14, 11, 26], [16, 8, 32, 28], [51, 14, 11, 26]],
};
export function LayoutPicker<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="ad-field ad-wide">
      <span className="mono">Layout</span>
      <span className="ad-layouts" role="radiogroup" aria-label="Layout">
        {options.map((o) => (
          <button type="button" role="radio" aria-checked={o === value} key={o} onClick={() => onChange(o)}>
            <svg viewBox="0 0 64 48" aria-hidden="true">
              {(SKETCH[o] ?? []).map(([x, y, w, h], i) => (
                <rect key={i} x={x} y={y} width={w} height={h} rx={2} />
              ))}
            </svg>
            <span className="mono">{o}</span>
          </button>
        ))}
      </span>
    </div>
  );
}

export function Select<T extends string>({ label, value, options, onChange, hint }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; hint?: string }) {
  return (
    <Field label={label} hint={hint}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Field>
  );
}

/** Ordered rows with move up/down + remove. Keyboard friendly; no drag library. */
export function Rows<T extends { id: string }>({
  items,
  onChange,
  render,
  make,
  addLabel,
  empty,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
  make: () => T;
  addLabel: string;
  empty?: string;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="ad-rows">
      {items.length === 0 && empty && <p className="ad-empty mono">{empty}</p>}
      {items.map((it, i) => (
        <div className="ad-row" key={it.id}>
          <span className="mono ad-row-n">{String(i + 1).padStart(2, "0")}</span>
          <div className="ad-row-body">{render(it, (patch) => onChange(items.map((x) => (x.id === it.id ? { ...x, ...patch } : x))))}</div>
          <span className="ad-row-tools">
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
              {"↑"}
            </button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
              {"↓"}
            </button>
            <button type="button" aria-label="Remove" className="ad-x" onClick={() => onChange(items.filter((x) => x.id !== it.id))}>
              {"×"}
            </button>
          </span>
        </div>
      ))}
      {addLabel && (
        <button type="button" className="ad-btn ad-add" onClick={() => onChange([...items, make()])}>
          + {addLabel}
        </button>
      )}
    </div>
  );
}

/** A list of plain strings (bullets) edited one per row. */
export function StringList({ label, values, onChange, hint, addLabel = "Add line" }: { label: string; values: string[]; onChange: (v: string[]) => void; hint?: string; addLabel?: string }) {
  const [ids, setIds] = useState(() => values.map(() => uid()));
  const rows = values.map((v, i) => ({ id: ids[i] ?? `x${i}`, v }));
  return (
    <div className="ad-field ad-wide">
      <span className="mono">{label}</span>
      <Rows
        items={rows}
        onChange={(n) => {
          setIds(n.map((r) => r.id));
          onChange(n.map((r) => r.v));
        }}
        render={(r, set) => <input aria-label={label} value={r.v} onChange={(e) => set({ v: e.target.value })} />}
        make={() => ({ id: uid(), v: "" })}
        addLabel={addLabel}
      />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function TagInput({ label, values, onChange, suggestions = [], hint }: { label: string; values: string[]; onChange: (v: string[]) => void; suggestions?: string[]; hint?: string }) {
  const [draft, setDraft] = useState("");
  const add = (t: string) => {
    const v = t.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="ad-field ad-wide">
      <span className="mono">{label}</span>
      <div className="ad-tags">
        {values.map((t) => (
          <button type="button" key={t} className="ad-tag" onClick={() => onChange(values.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
            {t} <span aria-hidden="true">{"×"}</span>
          </button>
        ))}
        <input
          value={draft}
          placeholder="Type, press Enter"
          aria-label={`Add ${label}`}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
          }}
          onBlur={() => add(draft)}
        />
      </div>
      {suggestions.filter((s) => !values.includes(s)).length > 0 && (
        <div className="ad-suggest">
          {suggestions
            .filter((s) => !values.includes(s))
            .map((s) => (
              <button type="button" key={s} onClick={() => add(s)}>
                + {s}
              </button>
            ))}
        </div>
      )}
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="ad-section">
      <header>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      <div className="ad-grid">{children}</div>
    </section>
  );
}

async function upload(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!r.ok || !j.url) throw new Error(j.error ?? "Upload failed.");
  return j.url;
}

function measure(src: string): Promise<{ w: number; h: number }> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight });
    im.onerror = () => res({ w: 1440, h: 900 });
    im.src = src;
  });
}

export type ShotRow = { id: string; src: string; kind: "desktop" | "phone" | "plain"; caption: string; w: number; h: number };

/** Upload real captures, say what each one is (desktop / phone / plain), caption and order them. The first is the hero. */
export function ShotsEditor({ shots, onChange }: { shots: ShotRow[]; onChange: (v: ShotRow[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);
  const inputId = useId();

  const take = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, 16);
    if (!list.length) return;
    setBusy(true);
    setErr("");
    try {
      const added: ShotRow[] = [];
      for (const f of list) {
        const src = await upload(f);
        const { w, h } = await measure(src);
        added.push({ id: uid(), src, kind: h > w * 1.2 ? "phone" : "desktop", caption: "", w, h });
      }
      onChange([...shots, ...added]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-field ad-wide">
      <Rows
        items={shots}
        onChange={onChange}
        addLabel=""
        empty="No captures yet. The site shows abstract artwork until you add some."
        make={() => ({ id: uid(), src: "", kind: "desktop" as const, caption: "", w: 1440, h: 900 })}
        render={(s, set) => (
          <div className="ad-shotrow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt="" />
            <div className="ad-inline">
              <Select label="Shown as" value={s.kind} options={["desktop", "phone", "plain"] as const} onChange={(kind) => set({ kind })} />
              <Text label="Caption" value={s.caption} onChange={(caption) => set({ caption })} maxLength={120} />
            </div>
          </div>
        )}
      />
      <label
        htmlFor={inputId}
        className="ad-drop ad-drop-wide"
        data-over={over}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void take(e.dataTransfer.files);
        }}
      >
        <span className="mono">{busy ? "Uploading" : "Drop screenshots here, or choose files"}</span>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple
          disabled={busy}
          onChange={(e) => {
            void take(e.target.files ?? []);
            e.target.value = "";
          }}
        />
      </label>
      {err && (
        <small className="ad-err" role="alert">
          {err}
        </small>
      )}
      <small>The first capture leads. Desktop shows in a browser frame, phone in a device frame, plain as-is. JPG, PNG, WebP, AVIF or GIF, up to 4 MB each.</small>
    </div>
  );
}
