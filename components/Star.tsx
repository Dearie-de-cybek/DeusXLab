/** The DeusX four-point star, redrawn as a path so it can scale, mask and morph. */
export const STAR_PATH =
  "M50 0C53 29 71 47 100 50C71 53 53 71 50 100C47 71 29 53 0 50C29 47 47 29 50 0Z";

export default function Star({ className, title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}
