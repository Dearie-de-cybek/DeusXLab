"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

const FieldShader = dynamic(() => import("./FieldShader"), { ssr: false });

/**
 * Persistent colour layer. Never unmounts: chapters are camera moves over it.
 * Server-rendered poster (derived from the logo) is the first paint and the fallback;
 * the shader fades in over it once it has drawn a frame.
 */
export default function Stage() {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saver) return;
    // Not requestIdleCallback: it can starve in background/hidden panes and the field would never start.
    const id = window.setTimeout(() => setEnabled(true), 250);
    return () => window.clearTimeout(id);
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className="stage" data-ready={ready} aria-hidden="true">
      {enabled && <FieldShader onReady={onReady} />}
    </div>
  );
}
