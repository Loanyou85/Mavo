"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const STEPS = ["Ouverture du site sur mobile…", "Captures mobile et ordinateur…", "Lecture du message et des preuves…", "Classement des problèmes…", "Écriture des corrections…"];

/** Écran d'attente d'un audit : relit l'état toutes les 3 s et affiche le rapport dès qu'il est prêt. */
export function AuditWaiting({ id, host }: { id: string; host: string }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  useEffect(() => {
    const steps = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 9000);
    const poll = setInterval(async () => {
      const r = await fetch(`/api/site-audits/${id}`, { cache: "no-store" }).catch(() => null);
      const d = (await r?.json().catch(() => null)) as { status?: string } | null;
      if (d?.status && d.status !== "en_cours") router.refresh();
    }, 3000);
    return () => {
      clearInterval(steps);
      clearInterval(poll);
    };
  }, [id, router]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-20 text-center">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-accent-soft border-t-accent" aria-hidden="true" />
      <h1 className="title-md mt-8">Audit de {host}</h1>
      <p className="text-shimmer mt-3 text-lg" role="status">
        {STEPS[i]}
      </p>
      <p className="mt-6 text-sm text-muted">Environ une minute. Tu peux quitter cette page : le rapport t&apos;attendra dans Audits.</p>
    </div>
  );
}
