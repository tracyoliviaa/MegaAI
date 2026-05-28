import { AppShell } from "@/components/app-shell";
import { PricingCards } from "@/components/billing/pricing-cards";
import { requireUser } from "@/server/auth/guards";

export default async function PricingPage() {
  const user = await requireUser();

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-5 py-6">
        <div className="mb-8">
          <p className="text-sm text-slate-400">Subscription</p>
          <h1 className="mt-1 text-3xl font-semibold">Plans</h1>
        </div>
        <PricingCards currentPlan={user.plan} />
      </div>
    </AppShell>
  );
}
