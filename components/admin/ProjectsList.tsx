"use client";
import Link from "next/link";
import { useState } from "react";
import { saveProjectOrder } from "@/app/(admin)/admin/actions";
import type { ProjectRecord } from "@/lib/schema";
import { SaveBar, Toggle, useDoc } from "./ui";

type Row = Pick<ProjectRecord, "slug" | "title" | "kind" | "client" | "published" | "palette" | "tags">;

export default function ProjectsList({ initial }: { initial: Row[] }) {
  const { doc, update, dirty, savedAt, error, pending, save } = useDoc<Row[]>(initial);
  const [q, setQ] = useState("");
  const move = (i: number, d: number) =>
    update((l) => {
      const n = [...l];
      const j = i + d;
      if (j < 0 || j >= n.length) return l;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const shown = doc.filter((p) => !q || `${p.title} ${p.client} ${p.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="ad-editor">
      <div className="ad-toolbar">
        <input className="ad-search" type="search" placeholder="Search projects" aria-label="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
        <Link className="ad-btn ad-btn-primary" href="/admin/projects/new">
          + New project
        </Link>
      </div>
      <p className="ad-note">Order here is the order on the home page, the archive and the case-study &ldquo;next project&rdquo; chain.</p>

      <ol className="ad-list">
        {shown.map((p) => {
          const i = doc.indexOf(p);
          return (
            <li key={p.slug} data-hidden={!p.published}>
              <span className="mono ad-row-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="ad-chip" style={{ background: `linear-gradient(135deg, ${p.palette.bg} 55%, ${p.palette.accent} 55%)` }} aria-hidden="true" />
              <Link href={`/admin/projects/${p.slug}`} className="ad-list-main">
                <strong>{p.title}</strong>
                <span className="mono">
                  {p.kind} / {p.client || "no client"}
                </span>
              </Link>
              <Toggle label={p.published ? "Live" : "Hidden"} checked={p.published} onChange={(published) => update((l) => l.map((x) => (x.slug === p.slug ? { ...x, published } : x)))} />
              <span className="ad-row-tools">
                <button type="button" aria-label={`Move ${p.title} up`} onClick={() => move(i, -1)} disabled={i === 0 || Boolean(q)}>
                  {"↑"}
                </button>
                <button type="button" aria-label={`Move ${p.title} down`} onClick={() => move(i, 1)} disabled={i === doc.length - 1 || Boolean(q)}>
                  {"↓"}
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      {shown.length === 0 && <p className="ad-empty mono">No projects match.</p>}

      <SaveBar dirty={dirty} savedAt={savedAt} error={error} pending={pending} onSave={() => save((d) => saveProjectOrder(d.map((p) => ({ slug: p.slug, published: p.published }))))} />
    </div>
  );
}
