import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { HUBS, callHubAction, hubBaseUrl, hubTag } from "@/lib/hubs";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Asks every connected hub to pull fresh data (e.g. Polar Profits re-syncs
// Shopify + ads), then clears the cached summaries so the overview shows it.
// Hubs throttle themselves, so calling this on every page load is fine.
export async function POST() {
  const connected = HUBS.filter((h) => hubBaseUrl(h));
  const results = await Promise.all(
    connected.map(async (hub) => {
      const r = await callHubAction(hub, "refresh", 280_000);
      revalidateTag(hubTag(hub.id));
      return { hub: hub.id, refreshed: Boolean(r && !r.skipped), skipped: Boolean(r?.skipped) };
    })
  );
  return NextResponse.json({ ok: true, results });
}
