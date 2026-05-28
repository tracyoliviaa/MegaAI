import { AppShell } from "@/components/app-shell";
import { KnowledgeUpload } from "@/components/knowledge/knowledge-upload";
import { requireUser } from "@/server/auth/guards";

export default async function KnowledgePage() {
  const user = await requireUser();
  const isPro = user.plan === "pro";

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-5 py-6">
        <div className="mb-6">
          <p className="text-sm text-slate-400">Document-backed coaching</p>
          <h1 className="mt-1 text-3xl font-semibold">Knowledge base</h1>
        </div>
        <KnowledgeUpload isPro={isPro} />
      </div>
    </AppShell>
  );
}
