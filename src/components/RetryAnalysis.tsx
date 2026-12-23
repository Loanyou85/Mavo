"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Bouton « Relancer l'analyse » : relance côté serveur puis recharge la page (qui affiche la progression). */
export function RetryAnalysis({ auditId, accessKey, label = "Relancer l'analyse" }: { auditId: string; accessKey?: string; label?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/audits/${auditId}/relancer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ k: accessKey }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "La relance n'a pas marché. Réessaie dans un instant.");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={go} disabled={loading} className="btn-primary" aria-busy={loading}>
        {loading ? "Relance…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
