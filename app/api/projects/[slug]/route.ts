import { getProjectBySlug, getProjects } from "@/lib/store";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const project = await getProjectBySlug((await params).slug);
  const headers = { "access-control-allow-origin": "*" };
  return project ? Response.json({ project }, { headers }) : Response.json({ error: "Not found." }, { status: 404, headers });
}
