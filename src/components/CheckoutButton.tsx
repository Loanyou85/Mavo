"use client";

import { useState } from "react";
import { getAttribution, track } from "@/lib/track";

type Props = {
  plan: "audit_express" | "diagnostic" | "suivi_mensuel" | "suivi_annuel";
  auditId?: string;
  accessKey?: string;
  children: React.ReactNode;
  className?: string;
};

/** Ouvre Stripe Checkout. Le paiement n'est enregistré que par le webhook. */
export function CheckoutButton({ plan, auditId, accessKey, children, className = "btn-primary w-full" }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setLoading(true);
    setError(null);
    if (plan === "diagnostic") track("clic_offre_79");
    const a = getAttribution();
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          audit_id: auditId,
          k: accessKey,
          session_id: a?.session_id,
          source: a?.source,
          from: window.location.pathname,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Le paiement est momentanément indisponible.");
      track("paiement_lance");
      window.location.href = data.url;
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={go} disabled={loading} className={className} aria-busy={loading}>
        {loading ? "Ouverture du paiement…" : children}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
