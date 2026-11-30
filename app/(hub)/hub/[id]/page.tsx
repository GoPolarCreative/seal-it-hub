import { notFound } from "next/navigation";
import HubCard from "@/components/HubCard";
import { fetchHub, getHub } from "@/lib/hubs";

export const dynamic = "force-dynamic";

// One page per hub. Starts as the full summary card + alerts; build hub-specific views here later.
export default async function HubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hub = getHub(id);
  if (!hub) notFound();
  const result = await fetchHub(hub);

  return (
    <>
      <header>
        <p className="text-sm font-medium text-seal-dark">{hub.icon} Hub</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{hub.name}</h1>
        <p className="mt-1 text-sm text-muted">{hub.tagline}</p>
      </header>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <HubCard hub={hub} result={result} hero />
      </section>

      {result.state === "ok" && result.data.alerts.length > 0 && (
        <section className="mt-5 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-sm font-semibold">Alerts</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
            {result.data.alerts.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </section>
      )}
    </>
  );
}
