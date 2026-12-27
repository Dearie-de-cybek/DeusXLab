import { describe, expect, it } from "vitest";
import { contrast, extractPalette, hexToHsl, hslToHex } from "@/lib/palette";

const pixels = (...runs: [string, number][]) =>
  runs.flatMap(([hex, n]) => Array.from({ length: n }, () => [...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), 255]).flat());

describe("palette", () => {
  it("takes the commonest colour as background and vivid ones as accents", () => {
    const p = extractPalette(pixels(["#0a1628", 900], ["#d4af37", 60], ["#41bbac", 30], ["#808080", 200]))!;
    expect(p.bg).toBe("#0a1628");
    expect(p.accent).toBe("#d4af37");
    expect(p.accent2).toBe("#41bbac");
    expect(contrast(p.fg, p.bg)).toBeGreaterThan(4.5);
  });
  it("picks dark text on a light background and ignores clear pixels", () => {
    const p = extractPalette([...pixels(["#f1efdf", 50]), 255, 0, 0, 0])!;
    expect(contrast(p.fg, p.bg)).toBeGreaterThan(4.5);
    expect(p.accent).not.toBe("#ff0000");
    expect(extractPalette([0, 0, 0, 0])).toBeNull();
  });
  it("round trips through HSL", () => {
    for (const hex of ["#cd1061", "#f5a524", "#000000", "#ffffff"]) expect(hslToHex(...hexToHsl(hex))).toBe(hex);
  });
});
