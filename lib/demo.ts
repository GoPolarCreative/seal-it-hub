import { HubSummary } from "./summary";

// Sample data shown only when DEMO_MODE=true and a hub isn't connected yet.
export function demoSummary(id: string): HubSummary {
  const now = new Date().toISOString();
  const base = { updated_at: now, link: "#" };
  switch (id) {
    case "profit":
      return {
        ...base, hub: "profit", status: "good",
        headline: "$1,482 profit today",
        metrics: [
          { label: "Revenue today", value: "$4,920", hint: "62 orders" },
          { label: "Ad spend", value: "$1,610", hint: "ROAS 3.06" },
          { label: "Profit today", value: "$1,482", hint: "30.1% margin" },
          { label: "Month to date", value: "$38,240" },
        ],
        alerts: [],
      };
    case "creators":
      return {
        ...base, hub: "creators", status: "warning",
        headline: "7 of 12 creators uploaded this month",
        metrics: [
          { label: "Uploads this month", value: 23 },
          { label: "Not uploaded", value: 5 },
          { label: "In testing", value: 4 },
        ],
        alerts: ["5 creators haven't uploaded this month"],
      };
    case "customer-service":
      return {
        ...base, hub: "customer-service", status: "warning",
        headline: "3 new troubleshoot videos",
        metrics: [
          { label: "New", value: 3 },
          { label: "Open cases", value: 6 },
          { label: "Resolved (7d)", value: 14 },
        ],
        alerts: ["3 videos waiting for review"],
      };
    case "stock":
      return {
        ...base, hub: "stock", status: "bad",
        headline: "1 product under 14 days of cover",
        metrics: [
          { label: "Lowest cover", value: "11 days", hint: "Bag rolls 28cm" },
          { label: "SKUs tracked", value: 18 },
        ],
        alerts: ["Bag rolls 28cm: 11 days of stock left"],
      };
    case "ads":
      return {
        ...base, hub: "ads", status: "warning",
        headline: "ROAS 2.84 last 7 days on $6,920 spend",
        metrics: [
          { label: "Spend (7d)", value: "$6,920", hint: "vs $6,410 prior 7d" },
          { label: "ROAS (7d)", value: "2.84", hint: "target 2.50" },
          { label: "CPA (7d)", value: "$27.40", hint: "253 purchases" },
          { label: "Best ad", value: "$14.90 CPA", hint: "UGC · \"Freezer burn\" angle" },
        ],
        alerts: ["2 ads over $45 CPA with $150+ spent (7d)", "Frequency 3.4 on Retargeting AU ad set"],
      };
    case "google":
      return {
        ...base, hub: "google", status: "good",
        headline: "ROAS 4.12 last 7 days on $2,180 spend",
        metrics: [
          { label: "Spend (7d)", value: "$2,180" },
          { label: "ROAS (7d)", value: "4.12", hint: "target 3.00" },
          { label: "Conversions", value: 96, hint: "CPA $22.70" },
          { label: "Top campaign", value: "PMax – All", hint: "ROAS 4.8" },
        ],
        alerts: [],
      };
    case "email":
      return {
        ...base, hub: "email", status: "warning",
        headline: "$5,340 email revenue last 30 days (14.2% of store)",
        metrics: [
          { label: "Flow revenue (30d)", value: "$3,910", hint: "Abandoned checkout top" },
          { label: "Campaign revenue (30d)", value: "$1,430", hint: "4 campaigns sent" },
          { label: "List size", value: "18,420", hint: "+612 this month" },
          { label: "Unsub rate", value: "0.42%", hint: "last campaign" },
        ],
        alerts: ["Bag refill reminder flow open rate down to 31% (was 44%)"],
      };
    case "social":
      return {
        ...base, hub: "social", status: "good",
        headline: "11 posts this week, 48.6k reach",
        metrics: [
          { label: "Posts (7d)", value: 11, hint: "IG 7 · FB 4" },
          { label: "Reach (7d)", value: "48.6k", hint: "+18% vs prior week" },
          { label: "Engagement rate", value: "3.9%" },
          { label: "Top post", value: "12.4k reach", hint: "Reel · sous vide steak" },
        ],
        alerts: [],
      };
    default:
      return {
        ...base, hub: id, status: "good",
        headline: "Sample data",
        metrics: [],
        alerts: [],
      };
  }
}
