import type { Metadata } from "next";
import { getProjects, getSite } from "@/lib/store";
import SelectedWork from "@/components/work/SelectedWork";
import SetTheme from "@/components/SetTheme";

export async function generateMetadata(): Promise<Metadata> {
  const { pages, seo } = await getSite();
  const m = pages.work;
  const image = m.ogImage || seo.ogImage;
  return {
    title: m.title || "Work",
    ...(m.description ? { description: m.description } : {}),
    ...(image ? { openGraph: { images: [image] } } : {}),
  };
}

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <div className="archive-page">
      <SetTheme theme="light" label="Selected work" />
      <SelectedWork projects={projects} archive />
    </div>
  );
}
