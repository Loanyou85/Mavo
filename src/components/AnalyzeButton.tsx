"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Admin : relance l'analyse automatique ; le résultat arrive en brouillon dans le formulaire. */
export function AnalyzeButton({ auditId }: { auditId: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [message, setMessage] = useState("");

  async function run() {
    setState("busy");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/audits/${auditId}/analyze`, { method: "POST" });
      const out = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(out.error || `Erreur ${res.status}`);
      setState("idle");
      router.refresh();
    } catch (e) {
      setState("error");
      setMessage((e as Error).message);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={run} disabled={state === "busy"} className="btn-secondary min-h-10 text-sm">
        {state === "busy" ? "Analyse en cours… (≈ 1 min)" : "Pré-remplir avec l'analyse IA"}
      </button>
      {state === "error" && <span role="alert" className="text-sm text-danger">{message}</span>}
    </div>
  );
}
