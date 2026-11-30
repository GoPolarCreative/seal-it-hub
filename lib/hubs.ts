import { HubResult, isHubSummary } from "./summary";
import { demoSummary } from "./demo";

// ─── Hub registry ────────────────────────────────────────────────
// To add a hub: add one entry here, then set its URL env var in Vercel.
export type HubDef = {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  envUrl: string; // name of the env var holding the hub's base URL
};

export const HUBS: HubDef[] = [
  { id: "profit", name: "Profit", tagline: "Revenue, ad spend and profit", icon: "💰", envUrl: "HUB_PROFIT_URL" },
  { id: "creators", name: "Creators", tagline: "Uploads and content testing", icon: "🎬", envUrl: "HUB_CREATORS_URL" },
  { id: "customer-service", name: "Customer Service", tagline: "Open cases and troubleshoot videos", icon: "🛟", envUrl: "HUB_CS_URL" },
  { id: "stock", name: "Stock", tagline: "Inventory and reorder alerts", icon: "📦", envUrl: "HUB_STOCK_URL" },
  { id: "content", name: "Content Performance", tagline: "Best and worst ads by creator", icon: "📈", envUrl: "HUB_CONTENT_URL" },
];

export function getHub(id: string) {
  return HUBS.find((h) => h.id === id);
}

export function hubBaseUrl(hub: HubDef) {
  const url = process.env[hub.envUrl]?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

const DEMO = process.env.DEMO_MODE === "true";

// Fetches one hub's summary. Never throws — a broken hub just shows "offline".
export async function fetchHub(hub: HubDef): Promise<HubResult> {
  const base = hubBaseUrl(hub);
  if (!base) {
    return DEMO ? { state: "ok", data: demoSummary(hub.id), demo: true } : { state: "not_connected" };
  }
  try {
    const res = await fetch(`${base}/api/summary`, {
      headers: { "x-hub-secret": process.env.HUB_SECRET ?? "" },
      next: { revalidate: 300 }, // cache 5 min
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { state: "offline", error: `HTTP ${res.status}` };
    const json = await res.json();
    if (!isHubSummary(json)) return { state: "offline", error: "Summary is in the wrong format" };
    return { state: "ok", data: { ...json, link: json.link || base } };
  } catch (e) {
    return { state: "offline", error: e instanceof Error ? e.message : "Unreachable" };
  }
}

export async function fetchAllHubs() {
  const results = await Promise.all(HUBS.map(fetchHub));
  return HUBS.map((hub, i) => ({ hub, result: results[i] }));
}
