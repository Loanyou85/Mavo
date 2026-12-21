import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Tunnel" };

type Row = { name: string; step: number | null; source: string; sessions: number };

const STEPS: { label: string; name: string; step?: number }[] = [
  { label: "Visite accueil", name: "visite_accueil" },
  { label: "Audit commencé", name: "audit_commence" },
  { label: "Écran 1 validé · lien", name: "audit_etape_validee", step: 1 },
  { label: "Écran 2 validé · outil", name: "audit_etape_validee", step: 2 },
  { label: "Écran 3 validé · cible et prix", name: "audit_etape_validee", step: 3 },
  { label: "Écran 4 validé · chiffres", name: "audit_etape_validee", step: 4 },
  { label: "Écran 5 validé · e-mail (audit envoyé)", name: "audit_etape_validee", step: 5 },
  { label: "Résultat affiché", name: "resultat_affiche" },
  { label: "Clic sur l'offre 79 €", name: "clic_offre_79" },
  { label: "Paiement lancé", name: "paiement_lance" },
  { label: "Paiement réussi", name: "paiement_reussi" },
  { label: "Passage au suivi", name: "passage_suivi" },
];

const SOURCES = [
  { id: "", label: "Toutes" },
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "direct", label: "Direct" },
  { id: "autre", label: "Autre" },
];

const pct = (a: number, b: number) => (b > 0 ? `${(Math.round((a / b) * 1000) / 10).toLocaleString("fr-FR")} %` : "—");

export default async function AdminTunnel(props: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const days = sp.periode === "30" ? 30 : 7;
  const source = SOURCES.some((s) => s.id === sp.source) ? String(sp.source ?? "") : "";
  const since = new Date(Date.now() - days * 86_400_000).toISOString();

  const { data, error } = await db().rpc("funnel_stats", { p_since: since });
  const rows = (data ?? []) as Row[];

  const count = (name: string, step: number | undefined, src: string) =>
    rows
      .filter((r) => r.name === name && (step === undefined || r.step === step) && (!src || r.source === src))
      .reduce((s, r) => s + Number(r.sessions), 0);

  const values = STEPS.map((s) => count(s.name, s.step, source));
  const top = Math.max(values[0], ...values, 1);

  const qs = (p: Record<string, string>) => {
    const q = new URLSearchParams({ periode: String(days), ...(source ? { source } : {}), ...p });
    for (const [k, v] of [...q.entries()]) if (!v) q.delete(k);
    return `/admin?${q.toString()}`;
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl">Tunnel de Mavo</h1>
          <p className="mt-1 text-muted">Sessions uniques par étape, sur {days} jours. Compteurs anonymes.</p>
        </div>
        <div className="flex gap-1 rounded-[8px] bg-block p-1" role="group" aria-label="Période">
          {[7, 30].map((d) => (
            <Link key={d} href={qs({ periode: String(d) })} aria-current={days === d ? "true" : undefined}
              className={`rounded-[6px] px-3 py-1.5 text-sm font-medium ${days === d ? "bg-white shadow-sm" : "text-muted hover:text-ink"}`}>
              {d} jours
            </Link>
          ))}
        </div>
      </div>

      <nav aria-label="Source de trafic" className="flex flex-wrap gap-2">
        {SOURCES.map((s) => (
          <Link key={s.id || "all"} href={qs({ source: s.id })} aria-current={source === s.id ? "true" : undefined}
            className={`rounded-full border px-3 py-1 text-sm ${source === s.id ? "border-accent bg-accent-soft font-semibold" : "border-line text-muted hover:text-ink"}`}>
            {s.label}
          </Link>
        ))}
      </nav>

      {error && <p role="alert" className="text-danger">Impossible de lire les statistiques : {error.message}. As-tu exécuté le SQL ?</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Tunnel de conversion</caption>
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Étape</th>
              <th scope="col" className="w-[38%] py-2 pr-3 font-medium"><span className="sr-only">Barre</span></th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Sessions</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Taux de l&apos;étape</th>
              <th scope="col" className="py-2 text-right font-medium">Depuis la visite</th>
            </tr>
          </thead>
          <tbody>
            {STEPS.map((s, i) => {
              const v = values[i];
              const prev = i > 0 ? values[i - 1] : null;
              return (
                <tr key={s.label} className="border-b border-line">
                  <th scope="row" className="py-2.5 pr-3 font-medium">{s.label}</th>
                  <td className="py-2.5 pr-3" aria-hidden="true">
                    <div className="h-2.5 rounded-[4px] bg-block" title={`${s.label} : ${v}`}>
                      <div className="h-full rounded-[4px] bg-accent" style={{ width: `${v ? Math.max((v / top) * 100, 1) : 0}%` }} />
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">{v.toLocaleString("fr-FR")}</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{prev === null ? "—" : pct(v, prev)}</td>
                  <td className="py-2.5 text-right tabular-nums text-muted">{i === 0 ? "—" : pct(v, values[0])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="par-source">
        <h2 id="par-source" className="mb-3 text-xl">Par source</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Source</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Visites accueil</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Audits envoyés</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Paiements réussis</th>
                <th scope="col" className="py-2 text-right font-medium">Visite → paiement</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.filter((s) => s.id).map((s) => {
                const visits = count("visite_accueil", undefined, s.id);
                const audits = count("audit_etape_validee", 5, s.id);
                const paid = count("paiement_reussi", undefined, s.id);
                return (
                  <tr key={s.id} className="border-b border-line">
                    <th scope="row" className="py-2.5 pr-3 font-medium">{s.label}</th>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{visits}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{audits}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{paid}</td>
                    <td className="py-2.5 text-right tabular-nums">{pct(paid, visits)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-sm text-muted">
        Une session = un onglet. Phase 1 : le résultat est ouvert plus tard depuis l&apos;e-mail, souvent dans une nouvelle
        session ; les étapes après « audit envoyé » peuvent donc dépasser la précédente. La source vient des paramètres UTM,
        puis du referrer (ex. : <code>?utm_source=tiktok</code> dans le lien de ta bio).
      </p>
    </div>
  );
}
