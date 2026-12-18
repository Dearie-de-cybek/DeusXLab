import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAllProjects } from "@/lib/store";
import ProjectEditor from "@/components/admin/ProjectEditor";

export default async function EditProject({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const isNew = slug === "new";
  const project = isNew ? null : (await getAllProjects(true)).find((p) => p.slug === slug) ?? null;
  if (!isNew && !project) notFound();
  return (
    <>
      <header className="ad-head">
        <p className="mono">
          <Link href="/admin/projects">Projects</Link> / {isNew ? "New" : project!.slug}
        </p>
        <h1>{isNew ? "New project" : project!.title}</h1>
      </header>
      <ProjectEditor key={slug} initial={project} isNew={isNew} />
    </>
  );
}
