import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import ContentEditor from "@/components/admin/ContentEditor";

export const metadata = { title: "Home page" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Home page</p>
        <h1>
          The words <em>in each chapter.</em>
        </h1>
      </header>
      <ContentEditor initial={await getContent(true)} mode="home" />
    </>
  );
}
