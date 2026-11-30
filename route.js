import { GET as getDashboard } from "@/app/api/dashboard/route";
import { safeEqual } from "@/lib/session";
import sql from "@/app/api/utils/sql";
import { todayAest } from "@/app/api/utils/recalculate-day";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * HUB SUMMARY — GET /api/summary
 *
 * Feeds the Seal It master hub's Profit card. Uses the exact same numbers
 * as the Today tab (it calls /api/dashboard internally).
 *
 * Protected by the x-hub-secret header — must match HUB_SECRET in Vercel
 * (same value as the master hub's HUB_SECRET).
 */

const money = (n) => {
  const v = Number(n || 0);
  const sign = v < 0 ? "-" : "";
  return `${sign}$${Math.abs(v).toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
};

export async function GET(request) {
  const secret = process.env.HUB_SECRET;
  const given = request.headers.get("x-hub-secret") || "";
  if (!secret || !safeEqual(given, secret)) {
    return Response.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const res = await getDashboard();
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Dashboard failed");

    const t = data.today || {};

    // Month to date — same query the Profit tab's MTD button runs (/api/profit)
    const today = todayAest();
    const mtdRows = await sql(
      `SELECT COALESCE(SUM(net_revenue), 0) AS revenue, COALESCE(SUM(net_profit), 0) AS profit
       FROM daily_pnl WHERE date >= $1 AND date <= $2`,
      [today.substring(0, 7) + "-01", today],
    );
    const mtd = { revenue: Number(mtdRows[0]?.revenue || 0), profit: Number(mtdRows[0]?.profit || 0) };

    // Same maths as the Today tab
    const sales = Number(t.total_sales || 0);
    const profit = Number(t.net_profit || 0);
    const adSpend = Number(t.total_ad_spend || 0);
    const orders = Number(t.order_count || 0);
    const margin = sales > 0 ? ((profit / sales) * 100).toFixed(1) : "0.0";
    const roas = adSpend > 0 ? `${(sales / adSpend).toFixed(2)}x` : "—";

    // Flag stale data if the last sync is more than 3 hours old or failed
    const alerts = [];
    const sync = data.last_sync;
    const syncedAt = sync?.completed_at || sync?.started_at;
    if (sync?.status && /fail|error/i.test(sync.status)) {
      alerts.push("Last profit sync failed — open Polar Profits and hit Refresh");
    } else if (syncedAt) {
      const hrs = (Date.now() - new Date(syncedAt).getTime()) / 36e5;
      if (hrs > 3) alerts.push(`Profit data last synced ${Math.round(hrs)}h ago`);
    }
    if (profit < 0) alerts.push(`Running at a loss today (${money(profit)})`);

    const base = process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : new URL(request.url).origin;

    return Response.json(
      {
        hub: "profit",
        updated_at: syncedAt ? new Date(syncedAt).toISOString() : new Date().toISOString(),
        status: profit < 0 ? "bad" : alerts.length ? "warning" : "good",
        headline: `${money(profit)} net profit today`,
        metrics: [
          { label: "Total sales", value: money(sales), hint: `${orders} orders` },
          { label: "Net profit", value: money(profit), hint: `${margin}% margin` },
          { label: "Ad spend", value: money(adSpend), hint: `ROAS ${roas}` },
          { label: "Profit MTD", value: money(mtd.profit), hint: `${money(mtd.revenue)} revenue MTD` },
        ],
        alerts,
        link: base,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/summary error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
