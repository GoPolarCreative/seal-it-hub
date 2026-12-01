import HubCard from "@/components/HubCard";
import RefreshButton from "@/components/RefreshButton";
import { fetchAllHubs } from "@/lib/hubs";

export const dynamic = "force-dynamic";

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-AU", { hour: "numeric", hour12: false, timeZone: "Australia/Brisbane" }).format(new Date())
  );
  if (hour < 12) return "Morning";
  if (hour < 17) return "Arvo";
  return "Evening";
}

export default async function Overview() {
  const hubs = await fetchAllHubs();
  const today = new Intl.DateTimeFormat("en-AU", {
    weekday: "long", day: "numeric", month: "long", timeZone: "Australia/Brisbane",
  }).format(new Date());

  const alerts = hubs.flatMap(({ hub, result }) =>
    result.state === "ok" ? result.data.alerts.map((a) => ({ hub, text: a, status: result.data.status })) : []
  );
  const connected = hubs.filter((h) => h.result.state === "ok").length;
  const [hero, ...rest] = hubs; // Profit is first → hero card

  return (
    <>
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-seal-dark">{today}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{greeting()}, Chris 👋</h1>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted">{connected} of {hubs.length} hubs reporting</p>
          <RefreshButton />
        </div>
      </header>

      {/* Alerts — only shows when something needs attention */}
      {alerts.length > 0 && (
        <section className="mt-8 rounded-2xl border border-warn/30 bg-warn/5 p-5">
          <h2 className="text-sm font-semibold">Needs attention</h2>
          <ul className="mt-3 space-y-2">
            {alerts.map((a, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className={`h-2 w-2 shrink-0 rounded-full ${a.status === "bad" ? "bg-bad" : "bg-warn"}`} />
                <span className="font-medium">{a.hub.name}</span>
                <span className="text-muted">{a.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <HubCard hub={hero.hub} result={hero.result} hero />
        {rest.map(({ hub, result }) => (
          <HubCard key={hub.id} hub={hub} result={result} />
        ))}
      </section>
    </>
  );
}
