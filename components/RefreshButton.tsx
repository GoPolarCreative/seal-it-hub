"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Refreshes all hubs when the overview opens (hubs skip it if they synced
// in the last 10 min), plus a manual button.
export default function RefreshButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      await fetch("/api/refresh", { method: "POST" });
    } catch {
      /* card will show its own error state */
    } finally {
      router.refresh();
      setBusy(false);
    }
  }, [router]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    refresh();
  }, [refresh]);

  return (
    <button
      onClick={refresh}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition hover:border-seal hover:text-seal-dark disabled:opacity-70"
    >
      <svg viewBox="0 0 24 24" className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {busy ? "Refreshing…" : "Refresh"}
    </button>
  );
}
