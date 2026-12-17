/**
 * The DeusX mark, taken from the supplied vector (Asset 3.svg) and fitted into a 100 x 100 box. It is a pinwheel of four
 * arms with flat-cut ends and concave sides, not a symmetric star, so never swap it for a generic sparkle.
 */
export const STAR_PATH =
  "M91.8 43.72h-36.25v-43.35l-11.09 -0.36c-0.09 1.6 -2.49 39.13 -36.91 43.75l0.65 12.54h17.09c10.58 0 19.15 8.57 19.15 19.15v24.19l11.09 0.36c0.09 -1.59 2.49 -39.13 36.91 -43.75l-0.65 -12.54Z";

export default function Star({ className, title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}
