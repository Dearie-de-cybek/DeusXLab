import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import ContentEditor from "@/components/admin/ContentEditor";

export const metadata = { title: "Capabilities + Method" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Capabilities + Method</p>
        <h1>
          What we build, <em>and how.</em>
        </h1>
      </header>
      <ContentEditor initial={await getContent(true)} mode="capabilities" />
    </>
  );
}
