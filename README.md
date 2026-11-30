# Seal It Master Hub

One login, one overview. Each Seal It hub (Profit, Creators, Customer Service, Stock, Content)
stays its own app and reports a short summary here via `/api/summary`. See `HUB_SUMMARY_SPEC.md`.

## Deploy (GitHub → Vercel)

1. Create a private GitHub repo `seal-it-hub` and upload this folder (or `git push`).
2. Vercel → Add New → Project → import the repo. Framework: Next.js (auto).
3. Add env vars from `.env.example` (at minimum `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `HUB_SECRET`).
   Set `DEMO_MODE=true` to preview the look before any hub is connected.
4. Deploy. Optional: add a domain like `hub.sealit.com.au`.

## Add a new hub
1. Add one line to `HUBS` in `lib/hubs.ts`.
2. Give that hub an `/api/summary` route (spec file has a drop-in).
3. Set its `HUB_..._URL` env var in Vercel and redeploy.

## Where things live
- `app/(hub)/page.tsx` — Overview tab
- `app/(hub)/hub/[id]/page.tsx` — one page per hub (build hub-specific views here)
- `lib/hubs.ts` — hub list + fetching
- `lib/summary.ts` — the summary format
- `app/globals.css` — Seal It colours (#01bf62 green, #78d8a9 mint, Poppins)
