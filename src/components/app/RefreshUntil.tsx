"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Recharge la page (données serveur) toutes les `every` ms tant que `done` est faux. */
export function RefreshUntil({ done, every = 3000, max = 40 }: { done: boolean; every?: number; max?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (done) return;
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      if (n > max) return clearInterval(t);
      router.refresh();
    }, every);
    return () => clearInterval(t);
  }, [done, every, max, router]);
  return null;
}
