import Link from "next/link";
import type { HubDef } from "@/lib/hubs";
import type { HubResult, HubStatus } from "@/lib/summary";

const STATUS: Record<HubStatus, { dot: string; label: string }> = {
  good: { dot: "bg-seal", label: "All good" },
  warning: { dot: "bg-warn", label: "Needs a look" },
  bad: { dot: "bg-bad", label: "Action needed" },
};

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs}h ago` : `${Math.round(hrs / 24)}d ago`;
}

export default function HubCard({ hub, result, hero = false }: { hub: HubDef; result: HubResult; hero?: boolean }) {
  return (
    <div className={`group flex flex-col rounded-2xl border border-line bg-white p-5 lg:p-6 transition hover:shadow-[0_8px_30px_-12px_rgba(1,191,98,0.35)] ${hero ? "lg:col-span-2" : ""}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link href={`/hub/${hub.id}`} className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-seal-tint text-lg">{hub.icon}</span>
          <div>
            <h3 className="font-semibold leading-tight">{hub.name}</h3>
            <p className="text-xs text-muted">{hub.tagline}</p>
          </div>
        </Link>
        <StatePill result={result} />
      </div>

      {/* Body */}
      {result.state === "ok" ? (
        <>
          <p className={`mt-5 font-semibold tracking-tight ${hero ? "text-3xl" : "text-xl"}`}>{result.data.headline}</p>
          <div className={`mt-5 grid gap-3 ${hero ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2"}`}>
            {result.data.metrics.slice(0, hero ? 4 : 4).map((m) => (
              <div key={m.label} className="rounded-xl bg-[#f6f8f7] px-3.5 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{m.label}</p>
                <p className="mt-1 text-lg font-semibold">{m.value}</p>
                {m.hint && <p className="text-xs text-muted">{m.hint}</p>}
              </div>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted">
            <span>Updated {timeAgo(result.data.updated_at)}</span>
            {result.data.link && result.data.link !== "#" && (
              <a href={result.demo ? result.data.link : `/go/${hub.id}`} target="_blank" rel="noreferrer" className="font-medium text-seal-dark hover:underline">
                Open hub →
              </a>
            )}
          </div>
        </>
      ) : result.state === "not_connected" ? (
        <div className="mt-5 flex flex-1 flex-col items-start justify-center rounded-xl border border-dashed border-line bg-[#fafbfa] p-5">
          <p className="text-sm font-medium">Not connected yet</p>
          <p className="mt-1 text-xs text-muted">Set <code className="rounded bg-black/5 px-1">{hub.envUrl}</code> in Vercel once this hub has its /api/summary.</p>
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col items-start justify-center rounded-xl bg-bad/5 p-5">
          <p className="text-sm font-medium text-bad">Can&apos;t reach this hub</p>
          <p className="mt-1 text-xs text-muted">{result.error}</p>
        </div>
      )}
    </div>
  );
}

function StatePill({ result }: { result: HubResult }) {
  if (result.state === "ok") {
    const s = STATUS[result.data.status];
    return (
      <span className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted">
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
        {result.demo ? "Demo" : s.label}
      </span>
    );
  }
  if (result.state === "offline") {
    return <span className="rounded-full bg-bad/10 px-2.5 py-1 text-[11px] font-medium text-bad">Offline</span>;
  }
  return <span className="rounded-full bg-black/5 px-2.5 py-1 text-[11px] font-medium text-muted">Not connected</span>;
}
