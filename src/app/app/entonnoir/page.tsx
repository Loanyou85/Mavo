import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getFunnel, mondayOf } from "@/lib/client-data";
import { FunnelEntryForm } from "@/components/FunnelEntryForm";
import { WeeklyCharts, WeeklyTable } from "@/components/WeeklyCharts";
import { FunnelBars } from "@/components/FunnelBars";

export const metadata: Metadata = { title: "Mon entonnoir" };

export default async function Entonnoir() {
  const user = await requireUser("/app/entonnoir");
  const entries = await getFunnel(user.id);
  const week = mondayOf();
  const current = entries.find((e) => e.week_start === week);
  const last = entries.at(-1);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl">Mon entonnoir</h1>
        <p className="mt-2 text-muted">Chaque semaine, note tes chiffres. On repère où tu perds tes visiteurs.</p>
      </div>

      <FunnelEntryForm week={week} defaults={current ?? undefined} />

      {last && (
        <section aria-labelledby="derniere">
          <h2 id="derniere" className="mb-4 text-xl">Dernière semaine saisie</h2>
          <div className="card p-5 sm:p-6">
            <FunnelBars
              steps={[
                { label: "Visites", value: last.visits },
                { label: "Inscriptions", value: last.signups },
                { label: "Écrans de paiement", value: last.checkouts },
                { label: "Ventes", value: last.sales },
              ]}
            />
          </div>
        </section>
      )}

      <section aria-labelledby="evolution">
        <h2 id="evolution" className="mb-4 text-xl">Évolution (12 dernières semaines)</h2>
        {entries.length === 0 ? (
          <p className="text-muted">Ta première saisie apparaîtra ici.</p>
        ) : (
          <>
            <WeeklyCharts entries={entries} />
            <details className="mt-5">
              <summary className="cursor-pointer text-sm font-semibold">Voir le tableau</summary>
              <div className="mt-3">
                <WeeklyTable entries={entries} />
              </div>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
