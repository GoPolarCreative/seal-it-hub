"use client";
import { useEffect, useRef, useState } from "react";

// Uses NEXT_PUBLIC_LOGO_URL if set, otherwise the logo from sealit.com.au.
// To self-host: drop logo.png into /public and set NEXT_PUBLIC_LOGO_URL=/logo.png
const LOGO_URL =
  process.env.NEXT_PUBLIC_LOGO_URL ||
  "https://sealit.com.au/cdn/shop/files/Seal_It_logo_copy.png?v=1694432230&width=760";

export default function Logo({ className = "h-9" }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Catches a load error that happened before React hydrated.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return <span className="text-2xl font-bold tracking-tight text-seal">Seal It</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={LOGO_URL} alt="Seal It" className={`${className} w-auto`} onError={() => setFailed(true)} />;
}
