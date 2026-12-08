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
  const url = link && allowed.some((a) => link.startsWith(`${a}/`) || link === a) ? link : base;
  return NextResponse.redirect(url);
}
