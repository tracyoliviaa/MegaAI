import Link from "next/link";
import { BookOpen, CreditCard, Gauge, Headphones, LogOut } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/knowledge", label: "Knowledge", icon: BookOpen },
  { href: "/pricing", label: "Pricing", icon: CreditCard }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-slate-950/70 p-5 backdrop-blur lg:block">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-indigo-500">
            <Headphones size={20} />
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-wide">Oakley Coach</span>
            <span className="text-xs text-slate-400">Learning OS</span>
          </span>
        </Link>
        <nav className="mt-9 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-300 transition hover:bg-white/8 hover:text-white"
            >
              <item.icon size={17} />
              {item.label}
            </Link>
          ))}
        </nav>
        <form action="/api/auth/logout" method="post" className="absolute bottom-5 left-5 right-5">
          <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-400 transition hover:bg-white/8 hover:text-white">
            <LogOut size={17} />
            Sign out
          </button>
        </form>
      </aside>
      <main className="lg:pl-64">{children}</main>
    </div>
  );
}
