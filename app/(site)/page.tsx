import ChapterDriver from "@/components/chapters/ChapterDriver";
import Hero from "@/components/chapters/Hero";
import Possibility from "@/components/chapters/Possibility";
import Creation from "@/components/chapters/Creation";
import SelectedWork from "@/components/work/SelectedWork";
import Method from "@/components/chapters/Method";
import Partnership from "@/components/chapters/Partnership";
import { getProjects, getSite } from "@/lib/store";

export default async function Home() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  const email = site.identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  return (
    <>
      <ChapterDriver />
      <Hero />
      <Possibility />
      <Creation projects={projects} />
      <SelectedWork projects={projects} />
      <Method />
      <Partnership email={email} />
    </>
  );
}
