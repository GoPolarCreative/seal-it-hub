import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { HUBS, callHubAction, hubBaseUrl, hubTag } from "@/lib/hubs";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Asks every connected hub to pull fresh data and WAITS for each one, then clears that hub's cached
// summary so the overview shows the new numbers.
//  POST /api/refresh          → opening the overview: hubs that synced in the last 15 min are skipped
//  POST /api/refresh?force=1  → the Refresh button: every hub syncs now
export async function POST(req: Request) {
  const force = new URL(req.url).searchParams.get("force") === "1";
  const connected = HUBS.filter((h) => hubBaseUrl(h));
  const results = await Promise.all(
    connected.map(async (hub) => {
      const r = await callHubAction(hub, "refresh", 285_000, { force, wait: true });
      revalidateTag(hubTag(hub.id));
      return { hub: hub.id, refreshed: Boolean(r && !r.skipped), skipped: Boolean(r?.skipped), failed: !r };
    })
  );
  return NextResponse.json({ ok: true, results });
}
