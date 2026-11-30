import { NextResponse } from "next/server";
import {
  ACCESS_PARAM,
  SESSION_COOKIE,
  accessLinkToken,
  createSessionToken,
  safeEqual,
  sessionCookieOptions,
  verifySessionToken,
} from "@/lib/session";

/**
 * Login gate for the whole app.
 *
 * Public (no login needed):
 *   /account/signin, /account/signup   – login pages
 *   /api/auth/*                        – login/logout endpoints
 *   /api/webhooks/shopify              – Shopify webhooks (verified by HMAC)
 *   /api/cron/*                        – hourly sync (verified by CRON_SECRET)
 *   /api/summary                       – master hub feed (verified by HUB_SECRET)
 *   /admin/import, /admin/set-password – check CRON_SECRET themselves
 *
 * Everything else requires a valid session cookie.
 *
 * Staying logged in:
 *   1. Pages opened on any other *.vercel.app address of this project
 *      (each deploy has its own URL) are redirected to the main domain,
 *      so the login cookie always applies.
 *   2. Private access link (Settings → Access link): opening
 *      /?access=<token> signs the browser in with no password.
 *   3. The login renews itself once a day while you use the app (cookie
 *      lasts 400 days, the browser maximum).
 */

const PUBLIC_PATHS = [
  /^\/account\/(signin|signup)(\/|$)/,
  /^\/api\/auth\//,
  /^\/api\/webhooks\/shopify(\/|$)/,
  /^\/api\/cron\//,
  /^\/api\/summary(\/|$)/,
  /^\/admin\/import(\/|$)/,
  /^\/api\/admin\/import(\/|$)/,
  /^\/admin\/set-password(\/|$)/,
  /^\/api\/admin\/set-password(\/|$)/,
];

const RENEW_AFTER_SECONDS = 60 * 60 * 24; // re-issue the cookie once a day

function canonicalHost() {
  // Set by Vercel on every deployment, e.g. "polar-profits.vercel.app".
  if (process.env.VERCEL_ENV !== "production") return null;
  return process.env.VERCEL_PROJECT_PRODUCTION_URL || null;
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;

  // 1. Always use the main domain for pages (not deployment-specific URLs).
  const mainHost = canonicalHost();
  const host = request.headers.get("host");
  if (
    mainHost &&
    host &&
    host !== mainHost &&
    request.method === "GET" &&
    !pathname.startsWith("/api/")
  ) {
    return NextResponse.redirect(`https://${mainHost}${pathname}${search}`, 308);
  }

  // 2. Private access link: /?access=<token> signs this browser in, no password.
  const accessParam = request.nextUrl.searchParams.get(ACCESS_PARAM);
  if (accessParam && request.method === "GET") {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete(ACCESS_PARAM);
    let ok = false;
    try {
      ok = safeEqual(accessParam, await accessLinkToken());
    } catch {
      ok = false;
    }
    if (ok) {
      if (clean.pathname.startsWith("/account/")) clean.pathname = "/";
      const res = NextResponse.redirect(clean);
      const token = await createSessionToken({
        id: "access-link",
        email: null,
        name: "Access link",
      });
      res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
      return res;
    }
  }

  if (PUBLIC_PATHS.some((re) => re.test(pathname))) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (session) {
    const res = NextResponse.next();
    // 3. Sliding login: renew once a day so active users never get logged out.
    const age = Math.floor(Date.now() / 1000) - (session.iat || 0);
    if (age > RENEW_AFTER_SECONDS) {
      try {
        const fresh = await createSessionToken({
          id: session.sub,
          email: session.email,
          name: session.name,
        });
        res.cookies.set(SESSION_COOKIE, fresh, sessionCookieOptions());
      } catch {
        /* keep the existing cookie */
      }
    }
    return res;
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = "/account/signin";
  url.search = `?callbackUrl=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png).*)"],
};
