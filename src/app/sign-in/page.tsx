import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignInPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6 py-10">
      <section className="w-full max-w-md rounded-md border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-slate-400">Continue coaching with your saved sessions and knowledge base.</p>
        <AuthForm mode="login" />
        <p className="mt-5 text-sm text-slate-400">
          New here?{" "}
          <Link href="/register" className="font-medium text-indigo-200 hover:text-white">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
