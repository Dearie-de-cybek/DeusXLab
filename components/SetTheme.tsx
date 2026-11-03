"use client";
import { useEffect } from "react";

/** Sets header contrast for pages that are not driven by the home chapters. */
export default function SetTheme({ theme, label }: { theme: "light" | "dark"; label: string }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new CustomEvent("dx:chapter", { detail: label }));
  }, [theme, label]);
  return null;
}
