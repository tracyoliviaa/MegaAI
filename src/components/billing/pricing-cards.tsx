"use client";

import { useState } from "react";
import { Check, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = ["Unlimited coaching sessions", "PDF knowledge base", "Semantic search context", "Subscription portal"];

export function PricingCards({ currentPlan }: { currentPlan: "free" | "pro" }) {
  const [isLoading, setLoading] = useState<string | null>(null);
  const isPro = currentPlan === "pro";

  async function checkout(plan: "monthly" | "yearly") {
    setLoading(plan);
    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan })
    });
    const body = await response.json().catch(() => null);
    if (response.ok && body.url) {
      window.location.href = body.url;
      return;
    }
    alert(body?.error ?? "Checkout unavailable.");
    setLoading(null);
  }

  async function portal() {
    setLoading("portal");
    const response = await fetch("/api/stripe/portal", { method: "POST" });
    const body = await response.json().catch(() => null);
    if (response.ok && body.url) {
      window.location.href = body.url;
      return;
    }
    alert(body?.error ?? "Billing portal unavailable.");
    setLoading(null);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="rounded-md border border-white/10 bg-slate-950/55 p-6">
        <h2 className="text-xl font-semibold">Free</h2>
        <p className="mt-2 text-sm text-slate-400">Short coaching sessions while you validate the workflow.</p>
        <p className="mt-6 text-3xl font-semibold">€0</p>
        <Button className="mt-6 w-full" variant="secondary" disabled>
          {isPro ? "Previous plan" : "Current plan"}
        </Button>
      </section>

      <section className="rounded-md border border-indigo-300/30 bg-indigo-500/10 p-6">
        <h2 className="text-xl font-semibold">Pro</h2>
        <p className="mt-2 text-sm text-indigo-100/75">For document-backed learning and sustained practice.</p>
        <p className="mt-6 text-3xl font-semibold">€9<span className="text-base text-slate-400">/month</span></p>
        <div className="mt-5 space-y-3">
          {features.map((feature) => (
            <p key={feature} className="flex items-center gap-2 text-sm text-slate-200">
              <Check size={16} className="text-emerald-300" />
              {feature}
            </p>
          ))}
        </div>
        {isPro ? (
          <Button className="mt-6 w-full" onClick={() => void portal()} disabled={isLoading !== null}>
            <CreditCard size={17} />
            Manage billing
          </Button>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button onClick={() => void checkout("monthly")} disabled={isLoading !== null}>
              {isLoading === "monthly" ? "Opening..." : "Monthly"}
            </Button>
            <Button variant="secondary" onClick={() => void checkout("yearly")} disabled={isLoading !== null}>
              {isLoading === "yearly" ? "Opening..." : "Yearly"}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
