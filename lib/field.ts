/** Mutable, non-React state shared between scroll choreography (GSAP) and the field shader. */
export const field = {
  /** window of the spectral ramp currently shown, 0..1 */
  r0: 0,
  r1: 1,
  /** 0 = off (covered, skip rendering) */
  live: 1,
  /** warps stronger at hero, calmer elsewhere */
  energy: 1,
  px: 0.5,
  py: 0.5,
};

if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") (window as unknown as { __field: typeof field }).__field = field;
