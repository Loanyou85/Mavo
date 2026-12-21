import type { FunnelEntry } from "@/lib/types";
import { FUNNEL_STEPS } from "@/lib/constants";

const W = 280;
const H = 96;
const PAD = { top: 10, right: 8, bottom: 18, left: 8 };

const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Petits multiples : une mini-courbe par étape de l'entonnoir, chacune à sa propre échelle
 * (les visites et les ventes n'ont pas le même ordre de grandeur — jamais de double axe).
 * Une seule couleur ; la dernière valeur est écrite en clair ; survol = valeur de la semaine.
 */
export function WeeklyCharts({ entries }: { entries: FunnelEntry[] }) {
  const data = entries.slice(-12);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {FUNNEL_STEPS.map((step) => {
        const points = data
          .map((e, i) => ({ i, week: e.week_start, v: e[step.key] }))
          .filter((p): p is { i: number; week: string; v: number } => p.v !== null);
        const max = Math.max(...points.map((p) => p.v), 1);
        const n = Math.max(data.length - 1, 1);
        const x = (i: number) => PAD.left + (i / n) * (W - PAD.left - PAD.right);
        const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
        const last = points.at(-1);
        const path = points.map((p, k) => `${k ? "L" : "M"}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");

        return (
          <figure key={step.key} className="card p-4">
            <figcaption className="flex items-baseline justify-between">
              <span className="text-sm font-semibold">{step.label}</span>
              <span className="text-lg font-bold tabular-nums">{last ? last.v.toLocaleString("fr-FR") : "—"}</span>
            </figcaption>
            {points.length === 0 ? (
              <p className="mt-6 text-sm text-muted">Pas encore de donnée.</p>
            ) : (
              <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" role="img" aria-label={`${step.label} par semaine, dernière valeur ${last?.v ?? "inconnue"}`}>
                <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} stroke="#E9E9E7" strokeWidth="1" />
                {points.length > 1 && <path d={path} fill="none" stroke="#2383E2" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
                {points.map((p) => (
                  <g key={p.week}>
                    <circle cx={x(p.i)} cy={y(p.v)} r="10" fill="transparent">
                      <title>{`Semaine du ${shortDate(p.week)} : ${p.v.toLocaleString("fr-FR")}`}</title>
                    </circle>
                    <circle cx={x(p.i)} cy={y(p.v)} r={p === last ? 4 : 2.5} fill={p === last ? "#2383E2" : "#FFFFFF"} stroke="#2383E2" strokeWidth="2" pointerEvents="none" />
                  </g>
                ))}
                {data.length > 0 && (
                  <>
                    <text x={PAD.left} y={H - 3} fontSize="10" fill="#6B6B6B">{shortDate(data[0].week_start)}</text>
                    <text x={W - PAD.right} y={H - 3} fontSize="10" fill="#6B6B6B" textAnchor="end">{shortDate(data.at(-1)!.week_start)}</text>
                  </>
                )}
              </svg>
            )}
          </figure>
        );
      })}
    </div>
  );
}

/** Vue tableau (accessibilité) de toutes les semaines saisies. */
export function WeeklyTable({ entries }: { entries: FunnelEntry[] }) {
  const fmt = (v: number | null) => (v === null ? "—" : v.toLocaleString("fr-FR"));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <caption className="sr-only">Saisies hebdomadaires de l&apos;entonnoir</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-2 pr-3 font-medium">Semaine du</th>
            {FUNNEL_STEPS.map((s) => (
              <th key={s.key} scope="col" className="py-2 pr-3 text-right font-medium">{s.label}</th>
            ))}
            <th scope="col" className="py-2 text-right font-medium">Pub (€)</th>
          </tr>
        </thead>
        <tbody>
          {[...entries].reverse().map((e) => (
            <tr key={e.id} className="border-b border-line">
              <th scope="row" className="py-2 pr-3 font-medium">{shortDate(e.week_start)}</th>
              {FUNNEL_STEPS.map((s) => (
                <td key={s.key} className="py-2 pr-3 text-right tabular-nums">{fmt(e[s.key])}</td>
              ))}
              <td className="py-2 text-right tabular-nums">{fmt(e.ad_budget)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
