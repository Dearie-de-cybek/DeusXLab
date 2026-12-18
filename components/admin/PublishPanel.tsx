"use client";
import { useState, useTransition } from "react";
import { discardAction, publishAction, rollbackAction } from "@/app/(admin)/admin/actions";
import type { PendingFile, Revision } from "@/lib/github-content";

export default function PublishPanel({ files, conflict, history }: { files: PendingFile[]; conflict: boolean; history: Revision[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (question: string, work: () => Promise<{ ok: boolean; error?: string }>) => {
    if (!confirm(question)) return;
    start(async () => {
      const r = await work();
      setError(r.ok ? "" : (r.error ?? "That did not work."));
    });
  };

  return (
    <>
      {error && (
        <p className="mono ad-err" role="alert">
          {error}
        </p>
      )}
      <section className="ad-section">
        <header>
          <h2>Unpublished changes</h2>
          <p>Publishing commits these to the live branch. The site updates when its deploy finishes.</p>
        </header>
        {conflict && <p className="mono ad-err">The live site changed the same lines. Discard the draft and make the changes again.</p>}
        {files.length === 0 ? (
          <p className="ad-empty mono">Nothing to publish.</p>
        ) : (
          <>
            {files.map((f) => (
              <details key={f.path}>
                <summary className="mono">
                  {f.path} ({f.status})
                </summary>
                <pre style={{ overflowX: "auto", fontSize: 12 }}>{f.patch || "No text preview for this file."}</pre>
              </details>
            ))}
            <p>
              <button type="button" className="ad-btn ad-btn-primary" disabled={pending || conflict} onClick={() => run("Publish these changes to the live site?", publishAction)}>
                Publish
              </button>{" "}
              <button type="button" className="ad-btn ad-danger" disabled={pending} onClick={() => run("Discard all unpublished changes?", discardAction)}>
                Discard draft
              </button>
            </p>
          </>
        )}
      </section>

      <section className="ad-section">
        <header>
          <h2>History</h2>
          <p>Rolling back restores the text and settings of that version as a new commit.</p>
        </header>
        <ul className="ad-todo">
          {history.map((r, i) => (
            <li key={r.sha}>
              <span>
                {r.message} <small className="mono">{`${r.sha.slice(0, 7)} · ${r.author} · ${r.date.slice(0, 10)}`}</small>
              </span>{" "}
              {i > 0 && (
                <button type="button" className="ad-btn" disabled={pending} onClick={() => run(`Roll the live site back to ${r.sha.slice(0, 7)}?`, () => rollbackAction(r.sha))}>
                  Roll back to this
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
