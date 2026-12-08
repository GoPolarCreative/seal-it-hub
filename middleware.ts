import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";


// Old *.vercel.app links forward to the sealit.com.au address (pages only — APIs, crons and hub calls answer on any host).
const CANONICAL_HOST = process.env.CANONICAL_HOST || "hub.sealit.com.au";
function canonicalRedirect(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const { pathname, search } = req.nextUrl;
  if (process.env.VERCEL_ENV === "production" && host.endsWith(".vercel.app") && req.method === "GET" && !pathname.startsWith("/api/"))
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, 308);
  return null;
}

export async function middleware(req: NextRequest) {
  const canonical = canonicalRedirect(req);
  if (canonical) return canonical;
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/login")) return NextResponse.next();

  const email = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!email) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.png|icon.png|apple-icon.png|robots.txt).*)"],
};
