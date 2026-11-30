import Sidebar from "@/components/Sidebar";
import { HUBS } from "@/lib/hubs";

export default function HubLayout({ children }: { children: React.ReactNode }) {
  const items = HUBS.map((h) => ({ href: `/hub/${h.id}`, label: h.name, icon: h.icon }));
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar items={items} />
      <main className="flex-1 min-w-0 px-5 py-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
