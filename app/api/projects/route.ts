import { getProjects } from "@/lib/store";

/** Published projects, as the site renders them. Built with the site, so it changes when content is published. */
export const dynamic = "force-static";

export async function GET() {
  return Response.json({ projects: await getProjects() }, { headers: { "access-control-allow-origin": "*" } });
}
