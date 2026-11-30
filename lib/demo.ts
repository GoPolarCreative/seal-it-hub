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
    default:
      return {
        ...base, hub: id, status: "good",
        headline: "Best ad this week: A014",
        metrics: [
          { label: "Best CPA", value: "$4.20", hint: "A014 · UGC" },
          { label: "Worst CPA", value: "$31.80", hint: "A009 · DEMO" },
          { label: "Ads live", value: 14 },
        ],
        alerts: [],
      };
  }
}
