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
  envFallback?: string; // older env var name still honoured if envUrl is blank
};

export const HUBS: HubDef[] = [
  { id: "profit", name: "Profit", tagline: "Revenue, ad spend and profit", icon: "💰", envUrl: "HUB_PROFIT_URL" },
  { id: "stock", name: "Stock", tagline: "Inventory and reorder alerts", icon: "📦", envUrl: "HUB_STOCK_URL" },
  { id: "customer-service", name: "Customer Service", tagline: "Open cases and troubleshoot videos", icon: "🛟", envUrl: "HUB_CS_URL" },
  { id: "creators", name: "Creators", tagline: "Uploads and content testing", icon: "🎬", envUrl: "HUB_CREATORS_URL" },
  // HUB_CONTENT_URL was the old placeholder name; still read so an existing Vercel setting keeps working.
  { id: "ads", name: "FB Ads", tagline: "Meta ads, angles and creatives", icon: "📣", envUrl: "HUB_ADS_URL", envFallback: "HUB_CONTENT_URL" },
  { id: "google", name: "Google Ads", tagline: "Search, Shopping and PMax performance", icon: "🔎", envUrl: "HUB_GOOGLE_URL" },
  { id: "email", name: "Email", tagline: "Klaviyo flows, campaigns and list health", icon: "✉️", envUrl: "HUB_EMAIL_URL" },
  { id: "social", name: "Organic Social", tagline: "Instagram and Facebook posts", icon: "📱", envUrl: "HUB_SOCIAL_URL" },
];

export function getHub(id: string) {
  return HUBS.find((h) => h.id === id);
}

export function hubBaseUrl(hub: HubDef) {
  const url = process.env[hub.envUrl]?.trim() || (hub.envFallback ? process.env[hub.envFallback]?.trim() : "");
  return url ? url.replace(/\/+$/, "") : null;
}

const DEMO = process.env.DEMO_MODE === "true";
// Once any real hub URL is set this is a live install: a missing URL means "not connected", never sample data.
const LIVE = HUBS.some((h) => hubBaseUrl(h));

// Fetches one hub's summary. Never throws — a broken hub just shows "offline".
export async function fetchHub(hub: HubDef): Promise<HubResult> {
  const base = hubBaseUrl(hub);
  if (!base) {
    return DEMO && !LIVE ? { state: "ok", data: demoSummary(hub.id), demo: true } : { state: "not_connected" };
  }
  try {
    const res = await fetch(`${base}/api/summary`, {
      headers: { "x-hub-secret": process.env.HUB_SECRET ?? "" },
      next: { revalidate: 300, tags: [hubTag(hub.id)] }, // cache 5 min, cleared after a refresh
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

export const hubTag = (id: string) => `hub-${id}`;

// Calls a hub's optional action endpoint: GET/POST {base}/api/hub/{action}
// - "login"   → { url } one-time link that logs you straight in
// - "refresh" → pulls fresh data inside that hub (may take a while)
export async function callHubAction(hub: HubDef, action: "login" | "refresh", timeoutMs = 10000) {
  const base = hubBaseUrl(hub);
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/hub/${action}`, {
      method: action === "refresh" ? "POST" : "GET",
      headers: { "x-hub-secret": process.env.HUB_SECRET ?? "" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null; // hub doesn't support this action (yet)
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function fetchAllHubs() {
  const results = await Promise.all(HUBS.map(fetchHub));
  return HUBS.map((hub, i) => ({ hub, result: results[i] }));
}
