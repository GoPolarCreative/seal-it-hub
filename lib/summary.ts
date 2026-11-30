// The one format every Seal It hub returns from GET /api/summary.
// See HUB_SUMMARY_SPEC.md. Keep this file identical across hubs.

export type HubStatus = "good" | "warning" | "bad";

export type HubMetric = {
  label: string;
  value: string | number;
  /** optional small note under the value, e.g. "vs $1,240 yesterday" */
  hint?: string;
};

export type HubSummary = {
  hub: string;
  updated_at: string; // ISO timestamp
  status: HubStatus;
  headline: string;
  metrics: HubMetric[];
  alerts: string[];
  link: string; // URL to open the full hub
};

export type HubResult =
  | { state: "ok"; data: HubSummary; demo?: boolean }
  | { state: "not_connected" }
  | { state: "offline"; error: string };

export function isHubSummary(x: unknown): x is HubSummary {
  if (!x || typeof x !== "object") return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.hub === "string" &&
    typeof s.updated_at === "string" &&
    (s.status === "good" || s.status === "warning" || s.status === "bad") &&
    typeof s.headline === "string" &&
    Array.isArray(s.metrics) &&
    Array.isArray(s.alerts)
  );
}
