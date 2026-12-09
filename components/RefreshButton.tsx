"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Result = { hub: string; refreshed: boolean; skipped: boolean; failed: boolean };

// Opening the overview refreshes any hub that hasn't synced in the last 15 min.
// The button makes every hub sync now and waits for them (up to a few minutes).
export default function RefreshButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const started = useRef(false);

  const refresh = useCallback(
    async (force: boolean) => {
      setBusy(true);
      setMsg(force ? "Updating every hub — can take a couple of minutes…" : null);
      try {
        const res = await fetch(`/api/refresh${force ? "?force=1" : ""}`, { method: "POST" });
        const j = (await res.json()) as { results?: Result[] };
        const failed = (j.results ?? []).filter((r) => r.failed).map((r) => r.hub);
        if (force) setMsg(failed.length ? `Updated — no answer from: ${failed.join(", ")}` : "All hubs updated ✓");
      } catch {
        if (force) setMsg("Couldn't reach the hubs");
      } finally {
        router.refresh();
        setBusy(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    refresh(false);
  }, [refresh]);

  return (
    <div className="flex items-center gap-3">
      {msg && <span className="max-w-xs text-right text-xs text-muted">{msg}</span>}
      <button
        onClick={() => refresh(true)}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition hover:border-seal hover:text-seal-dark disabled:opacity-70"
      >
        <svg viewBox="0 0 24 24" className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {busy ? "Refreshing…" : "Refresh"}
      </button>
    </div>
  );
}
