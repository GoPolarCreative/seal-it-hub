// Tiny signed-cookie login. Works in middleware (Edge) and server code.
export const SESSION_COOKIE = "sealit_hub_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

const enc = new TextEncoder();

async function hmac(data: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createSessionToken(email: string) {
  const payload = `${email}|${Date.now() + MAX_AGE_SECONDS * 1000}`;
  return `${btoa(payload)}.${await hmac(payload)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  let payload: string;
  try { payload = atob(b64); } catch { return null; }
  if ((await hmac(payload)) !== sig) return null;
  const [email, exp] = payload.split("|");
  if (!exp || Date.now() > Number(exp)) return null;
  return email;
}

export const sessionMaxAge = MAX_AGE_SECONDS;
