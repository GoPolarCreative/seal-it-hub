"use client";
import { useActionState } from "react";
import { login } from "./actions";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {} as { error?: string });

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      {/* Brand panel */}
      <section className="hidden lg:flex flex-col justify-between bg-seal p-12 text-white relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="absolute -left-16 bottom-10 h-64 w-64 rounded-full bg-seal-mint/30" />
        <span className="relative text-sm font-medium uppercase tracking-[0.2em] text-white/80">Seal It · Master Hub</span>
        <div className="relative">
          <h1 className="text-5xl font-semibold leading-tight">Everything Seal It,<br />one place.</h1>
          <p className="mt-4 max-w-md text-white/85">Profit, creators, customer service and stock — the short version, every day.</p>
        </div>
        <span className="relative text-xs text-white/70">Australia&apos;s #1 portable cordless vacuum sealer</span>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center p-6">
        <form action={action} className="w-full max-w-sm">
          <Logo className="h-10" />
          <h2 className="mt-8 text-2xl font-semibold">Log in</h2>
          <p className="mt-1 text-sm text-muted">Welcome back, crew.</p>

          <label className="mt-8 block text-sm font-medium">Email</label>
          <input name="email" type="email" required autoComplete="email"
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 outline-none focus:border-seal focus:ring-4 focus:ring-seal/15" />

          <label className="mt-4 block text-sm font-medium">Password</label>
          <input name="password" type="password" required autoComplete="current-password"
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 outline-none focus:border-seal focus:ring-4 focus:ring-seal/15" />

          {state?.error && <p className="mt-4 rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">{state.error}</p>}

          <button disabled={pending}
            className="mt-6 w-full rounded-lg bg-seal px-4 py-3 font-semibold text-white transition hover:bg-seal-dark disabled:opacity-60">
            {pending ? "Logging in…" : "Log in"}
          </button>
        </form>
      </section>
    </main>
  );
}
