import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6 py-10">
      <section className="w-full max-w-md rounded-md border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30">
        <h1 className="text-2xl font-semibold">Create account</h1>
        <p className="mt-2 text-sm text-slate-400">Start with free coaching, then unlock documents and unlimited sessions.</p>
        <AuthForm mode="register" />
        <p className="mt-5 text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-indigo-200 hover:text-white">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
