import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";

const capabilities = [
  { label: "Voice coaching", icon: Headphones },
  { label: "Spaced recall", icon: Brain },
  { label: "PDF knowledge", icon: BookOpen }
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-5">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-md bg-indigo-500">
            <Headphones size={18} />
          </span>
          <span className="font-semibold">Oakley Coach</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/sign-in" className="hidden rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-white/8 sm:block">
            Sign in
          </Link>
          <Link href="/register">
            <Button>Start free</Button>
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl gap-12 pb-16 pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="mb-5 inline-flex rounded-md border border-white/10 bg-white/8 px-3 py-1 text-sm text-indigo-100">
            Voice-first AI learning coach
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-normal text-white md:text-7xl">
            Oakley Coach
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            A SaaS command center for short-form coaching, document-backed recall, and Pro subscription workflows.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register">
              <Button>
                Create workspace
                <ArrowRight size={17} />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary">Open dashboard</Button>
            </Link>
          </div>
        </div>

        <div className="rounded-md border border-white/10 bg-slate-950/60 p-5 shadow-2xl shadow-black/35">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-sm text-slate-400">Live session</p>
              <h2 className="mt-1 text-xl font-semibold">System Design Review</h2>
            </div>
            <span className="flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
              <span className="size-2 rounded-full bg-emerald-400" />
              Listening
            </span>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-md bg-white/8 p-4">
              <p className="text-sm text-slate-400">You</p>
              <p className="mt-2 text-slate-100">Explain vector search like I am building it tonight.</p>
            </div>
            <div className="rounded-md bg-indigo-500/14 p-4">
              <p className="text-sm text-indigo-200">Coach</p>
              <p className="mt-2 text-white">Embed both query and chunks; nearest vectors become your prompt context.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {capabilities.map((item) => (
              <div key={item.label} className="rounded-md border border-white/10 p-3">
                <item.icon className="text-indigo-200" size={18} />
                <p className="mt-3 text-sm text-slate-300">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
