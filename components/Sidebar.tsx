"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

type NavItem = { href: string; label: string; icon: string };

export default function Sidebar({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const all: NavItem[] = [{ href: "/", label: "Overview", icon: "🏠" }, ...items];

  return (
    <aside className="lg:sticky lg:top-0 lg:h-screen lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-line bg-white flex lg:flex-col">
      <div className="px-5 py-4 lg:py-6 flex items-center">
        <Link href="/"><Logo className="h-8" /></Link>
      </div>

      <nav className="flex lg:flex-col gap-1 overflow-x-auto px-3 py-2 lg:py-0 flex-1">
        {all.map((item) => {
          const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-seal-tint text-seal-dark" : "text-muted hover:bg-black/[0.03] hover:text-ink"
              }`}>
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <form action="/api/logout" method="post" className="hidden lg:block p-3 border-t border-line">
        <button className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-muted hover:bg-black/[0.03] hover:text-ink">
          ↩ Log out
        </button>
      </form>
    </aside>
  );
}
