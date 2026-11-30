"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, createSessionToken, sessionMaxAge } from "@/lib/auth";

export async function login(_prev: { error?: string }, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const okEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const okPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!okEmail || !okPassword) return { error: "Hub isn't set up yet — add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel." };
  if (email !== okEmail || password !== okPassword) return { error: "Wrong email or password." };

  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAge,
  });
  redirect("/");
}
