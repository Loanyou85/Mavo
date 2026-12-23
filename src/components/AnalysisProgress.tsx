"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Page de résultat pendant l'analyse automatique : recharge les données toutes les 3 s
 * (le serveur affiche le rapport dès qu'il est prêt) et montre où en est l'analyse.
 */
export type ProgressStep = { at: number; label: string };

export function AnalysisProgress({
  startedAt,
  withScreens = false,
  steps: customSteps,
  label = "Progression de l'analyse",
}: {
  startedAt: string;
  withScreens?: boolean;
  steps?: ProgressStep[];
  label?: string;
}) {
  const router = useRouter();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const tick = () => setElapsed(Math.max(0, (Date.now() - start) / 1000));
    tick();
    const clock = setInterval(tick, 500);
    const refresh = setInterval(() => router.refresh(), 3000);
    return () => {
      clearInterval(clock);
      clearInterval(refresh);
    };
  }, [router, startedAt]);

  const steps = customSteps ?? [
    { at: 0, label: "Ouverture de ta page" },
    { at: 5, label: withScreens ? "Captures sur mobile et sur ordinateur" : "Lecture des textes, des boutons et des prix" },
    { at: 14, label: "Analyse du message, de la confiance, de l'action et du mobile" },
    { at: 38, label: "Écriture du prompt pour ton problème n°1" },
  ];
  const current = steps.reduce((acc, s, i) => (elapsed >= s.at ? i : acc), 0);
  // Avance vite au début puis ralentit : ne dépasse jamais 95 % avant la fin réelle.
  const pct = Math.min(95, Math.round(95 * (1 - Math.exp(-elapsed / 30))));

  return (
    <div>
      <div className="h-2 overflow-hidden rounded-full bg-block" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-6 space-y-3" aria-live="polite">
        {steps.map((s, i) => {
          const state = i < current ? "fait" : i === current ? "encours" : "avenir";
          return (
            <li key={s.label} className={`flex items-center gap-3 text-[15px] ${state === "avenir" ? "text-muted" : "text-ink"}`}>
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  state === "fait" ? "bg-accent text-white" : state === "encours" ? "border-2 border-accent" : "border border-line"
                }`}
              >
                {state === "fait" ? "✓" : state === "encours" ? <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> : null}
              </span>
              <span>
                {s.label}
                {state === "encours" && <span className="sr-only"> (en cours)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
