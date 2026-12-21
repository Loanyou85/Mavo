export type FunnelStep = { label: string; value: number | null };

/** En dessous de ce nombre de personnes, un taux de passage ne veut pas dire grand-chose. */
const MIN_BASE = 10;

const pct = (a: number, b: number) =>
  b > 0 ? `${(Math.round((a / b) * 1000) / 10).toLocaleString("fr-FR")} %` : "—";

/**
 * Entonnoir en barres horizontales, proportionnelles à la première étape.
 * Chaque barre porte sa valeur ; sous chaque étape, le taux de passage depuis l'étape précédente.
 * La plus grosse perte (taux le plus bas, sur au moins 10 personnes) est signalée par du texte, pas seulement par la couleur.
 */
export function FunnelBars({ steps, caption, highlightLeak = true }: { steps: FunnelStep[]; caption?: string; highlightLeak?: boolean }) {
  const max = Math.max(...steps.map((s) => s.value ?? 0), 1);

  let leakIndex = -1;
  if (highlightLeak) {
    let worst = 1;
    steps.forEach((s, i) => {
      if (i === 0) return;
      const prev = steps[i - 1].value;
      if (prev && prev >= MIN_BASE && s.value !== null) {
        const rate = s.value / prev;
        if (rate < worst) {
          worst = rate;
          leakIndex = i;
        }
      }
    });
  }

  return (
    <figure>
      <ol className="space-y-3">
        {steps.map((s, i) => {
          const prev = i > 0 ? steps[i - 1].value : null;
          const width = s.value ? Math.max((s.value / max) * 100, 0.8) : 0;
          const isLeak = i === leakIndex;
          return (
            <li key={s.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{s.label}</span>
                <span className="font-semibold tabular-nums">{s.value === null ? "—" : s.value.toLocaleString("fr-FR")}</span>
              </div>
              <div
                className="mt-1.5 h-2.5 w-full rounded-[4px] bg-block"
                title={s.value === null ? `${s.label} : non renseigné` : `${s.label} : ${s.value.toLocaleString("fr-FR")}`}
              >
                <div
                  className={`h-full rounded-[4px] ${isLeak ? "bg-accent" : "bg-accent/55"}`}
                  style={{ width: `${width}%` }}
                />
              </div>
              {i > 0 && prev !== null && s.value !== null && (
                <p className={`mt-1 text-xs ${isLeak ? "font-semibold text-ink" : "text-muted"}`}>
                  {pct(s.value, prev)} de l&apos;étape précédente{isLeak ? " · la plus grosse fuite" : ""}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {caption && <figcaption className="mt-4 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Étape qui fuit le plus (libellé), ou null si pas assez de chiffres. */
export function leakiestStep(steps: FunnelStep[]): { from: string; to: string; rate: number } | null {
  let best: { from: string; to: string; rate: number } | null = null;
  for (let i = 1; i < steps.length; i++) {
    const prev = steps[i - 1].value;
    const cur = steps[i].value;
    if (prev && prev >= MIN_BASE && cur !== null) {
      const rate = cur / prev;
      if (!best || rate < best.rate) best = { from: steps[i - 1].label, to: steps[i].label, rate };
    }
  }
  return best;
}
