import { requireAdmin } from "@/lib/auth";
import { getAllProjects } from "@/lib/store";
import ProjectsList from "@/components/admin/ProjectsList";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await requireAdmin();
  const all = await getAllProjects(true);
  const rows = all.map(({ slug, title, kind, client, published, palette, tags }) => ({ slug, title, kind, client, published, palette, tags }));
  return (
    <>
      <header className="ad-head">
        <p className="mono">Projects</p>
        <h1>
          The work, <em>in order.</em>
        </h1>
      </header>
      <ProjectsList initial={rows} />
    </>
  );
}
