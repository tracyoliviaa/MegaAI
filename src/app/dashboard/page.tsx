import { AppShell } from "@/components/app-shell";
import { CoachPanel } from "@/components/coach/coach-panel";
import { requireUser } from "@/server/auth/guards";

const stats = [
  { label: "Session turns", value: "0", detail: "Local session starts here" },
  { label: "Plan", value: "Free", detail: "Upgrade for knowledge base" },
  { label: "Recall cadence", value: "4th", detail: "Quiz mode interval" }
];

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-5 py-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">Signed in as {user.email}</p>
            <h1 className="mt-1 text-3xl font-semibold">Dashboard</h1>
          </div>
          <span className="rounded-md border border-white/10 bg-white/8 px-3 py-2 text-sm text-slate-200">
            {user.plan === "pro" ? "Pro plan" : "Free plan"}
          </span>
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-md border border-white/10 bg-slate-950/45 p-4">
              <p className="text-sm text-slate-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold">{stat.label === "Plan" ? user.plan : stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.detail}</p>
            </div>
          ))}
        </div>

        <CoachPanel />
      </div>
    </AppShell>
  );
}
