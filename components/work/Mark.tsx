import type { ProjectRecord } from "@/lib/schema";

/** The project's logo on a white chip; nothing when it has none. */
export default function Mark({ p, large = false }: { p: ProjectRecord; large?: boolean }) {
  if (!p.logo) return null;
  return (
    <span className={large ? "mk mk-large" : "mk"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.logo} alt="" />
    </span>
  );
}
