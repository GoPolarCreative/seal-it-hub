import { NextResponse } from "next/server";
import { callHubAction, getHub, hubBaseUrl, hubEnvUrl } from "@/lib/hubs";

export const dynamic = "force-dynamic";

// "Open hub →" lands here. Asks the hub for a one-time login link and sends you
// straight in. Only reachable when logged in to the master hub (middleware).
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hub = getHub(id);
  const base = hub ? hubBaseUrl(hub) : null;
  if (!hub || !base) return NextResponse.redirect(new URL("/", req.url));

  const login = await callHubAction(hub, "login");
  const allowed = [base, hubEnvUrl(hub)].filter(Boolean) as string[];
  const link = typeof login?.url === "string" ? login.url : "";
  // A hub that builds its link on its vercel.app address still opens on its sealit.com.au subdomain (same app, same token).
  let url = base;
  try {
    const u = new URL(link);
    const known = allowed.some((a) => new URL(a).host === u.host) || u.host.endsWith(".vercel.app");
    if (known) url = base + u.pathname + u.search;
  } catch {}
  return NextResponse.redirect(url);
}
