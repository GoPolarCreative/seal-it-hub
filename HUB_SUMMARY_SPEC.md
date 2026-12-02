# Seal It Hub Summary Spec (v1)

Every Seal It hub (Profit, Stock, Customer Service, Creators, FB Ads, Google Ads, Email, Organic Social) exposes ONE endpoint
the master hub reads. The master hub never touches a hub's database.

## Endpoint

`GET https://<hub-domain>/api/summary`

- Must check the header `x-hub-secret` equals the hub's `HUB_SECRET` env var → else return `401`.
- Use the SAME `HUB_SECRET` value in every hub and in the master hub.
- Respond fast (< 5 seconds). The master hub caches for 5 minutes and gives up after 8 seconds.

## Response (JSON)

```json
{
  "hub": "creators",
  "updated_at": "2026-11-30T02:00:00Z",
  "status": "warning",
  "headline": "7 of 12 creators uploaded this month",
  "metrics": [
    { "label": "Uploads this month", "value": 23 },
    { "label": "Not uploaded", "value": 5, "hint": "Sarah, Jess, Tom +2" }
  ],
  "alerts": ["5 creators haven't uploaded this month"],
  "link": "https://creator-hub.vercel.app/admin"
}
```

| Field | Type | Rules |
|---|---|---|
| `hub` | string | Hub id: `profit`, `stock`, `customer-service`, `creators`, `ads`, `google`, `email`, `social` |
| `updated_at` | ISO string | When this data was calculated |
| `status` | `good` / `warning` / `bad` | good = nothing to do, warning = have a look, bad = act today |
| `headline` | string | One line. The single most important thing. |
| `metrics` | array | Up to 4. `value` is a number or pre-formatted string ("$1,482"). `hint` optional. |
| `alerts` | string[] | Only things that need action. Empty array if none. Shows in "Needs attention". |
| `link` | string | Where "Open hub →" goes |

## Drop-in route for a Next.js hub

Save as `app/api/summary/route.ts` in the hub, then replace the placeholder numbers with real queries.

```ts
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (req.headers.get("x-hub-secret") !== process.env.HUB_SECRET) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  // ↓↓ Replace with real numbers from this hub's database ↓↓
  const uploaded = 7;
  const total = 12;
  // ↑↑

  const missing = total - uploaded;
  return NextResponse.json({
    hub: "creators",
    updated_at: new Date().toISOString(),
    status: missing === 0 ? "good" : "warning",
    headline: `${uploaded} of ${total} creators uploaded this month`,
    metrics: [
      { label: "Uploaded", value: uploaded },
      { label: "Not uploaded", value: missing },
    ],
    alerts: missing > 0 ? [`${missing} creators haven't uploaded this month`] : [],
    link: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  });
}
```

Then in the master hub's Vercel env vars, set `HUB_CREATORS_URL=https://<creator-hub-domain>` and redeploy.

Env var per hub id: `profit` → `HUB_PROFIT_URL`, `stock` → `HUB_STOCK_URL`, `customer-service` → `HUB_CS_URL`,
`creators` → `HUB_CREATORS_URL`, `ads` → `HUB_ADS_URL`, `google` → `HUB_GOOGLE_URL`, `email` → `HUB_EMAIL_URL`, `social` → `HUB_SOCIAL_URL`.

## Optional: `/api/hub/login` and `/api/hub/refresh`

Same `x-hub-secret` check as the summary.

- `GET /api/hub/login` → `{ "url": "https://<hub>/..." }` — a link that logs the master hub user
  straight into this hub. "Open hub →" on the master hub uses it (via `/go/<hub-id>`).
  The URL must start with the hub's base URL. If missing, "Open hub" just opens the hub's home page.
- `POST /api/hub/refresh` → `{ "refreshed": true }` or `{ "skipped": true }` — pull fresh data now.
  The overview calls it every time it opens, so the hub should skip if it refreshed recently.
