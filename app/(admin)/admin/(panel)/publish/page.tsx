import { requireAdmin } from "@/lib/auth";
import { githubStore } from "@/lib/store";
import PublishPanel from "@/components/admin/PublishPanel";

export const metadata = { title: "Publish" };

export default async function Page() {
  await requireAdmin();
  const github = githubStore();
  const [draft, history] = github ? await Promise.all([github.pending(), github.history()]) : [null, []];
  return (
    <>
      <header className="ad-head">
        <p className="mono">Publish</p>
        <h1>
          Review, publish <em>or roll back.</em>
        </h1>
      </header>
      {draft ? <PublishPanel files={draft.files} conflict={draft.conflict} history={history} /> : <p className="ad-empty mono">Content is stored on this machine, so saves are already live. Use git to review or undo them.</p>}
    </>
  );
}
