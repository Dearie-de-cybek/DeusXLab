"use client";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { field } from "@/lib/field";

type Mode = { label: string; theme: "light" | "dark"; range?: [number, number]; live?: 0 | 1; energy?: number };

const MODES: Record<string, Mode> = {
  identity: { label: "Identity", theme: "dark", range: [0, 1], live: 1, energy: 1 },
  possibility: { label: "Possibility", theme: "dark" },
  creation: { label: "Creation", theme: "light", live: 0 },
  work: { label: "Work", theme: "light", live: 0 },
  products: { label: "Products", theme: "dark" },
  method: { label: "Method", theme: "light", range: [0.66, 1], live: 1, energy: 0.5 },
  partnership: { label: "Partnership", theme: "dark", range: [0, 1], live: 1, energy: 1 },
};

/** Drives header theme, chapter label and the shared field state from the active chapter. */
export default function ChapterDriver() {
  useGSAP(() => {
    document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
      const mode = MODES[el.dataset.chapter ?? ""];
      if (!mode) return;
      const enter = () => {
        // A chapter whose colour changes as it plays says so itself with data-tone.
        document.documentElement.dataset.theme = el.dataset.tone ?? mode.theme;
        window.dispatchEvent(new CustomEvent("dx:chapter", { detail: mode.label }));
        if (mode.live !== undefined) field.live = mode.live;
        if (mode.range) gsap.to(field, { r0: mode.range[0], r1: mode.range[1], energy: mode.energy ?? 1, duration: 1.1, ease: "power2.inOut", overwrite: "auto" });
        else if (mode.energy !== undefined) gsap.to(field, { energy: mode.energy, duration: 1.1 });
      };
      ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", refreshPriority: -1, onEnter: enter, onEnterBack: enter });
    });
    // Pin spacers change the page height as sections initialise; re-measure once fonts and layout settle.
    const settle = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(settle);
    const t = window.setTimeout(settle, 700);
    window.addEventListener("load", settle);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", settle);
    };
  }, []);
  return null;
}
