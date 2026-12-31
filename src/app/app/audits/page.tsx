import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listAudits } from "@/lib/connector";
import { PageTitle, ScorePill, dateFr } from "@/components/app/ui";

export const metadata = { title: "Audits" };

export default async function AuditsPage() {
  const user = await requireUser("/app/audits");
  const audits = await listAudits(user.id, null, 100);
  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Audits" sub="Tous les audits lancés depuis ton IA ou depuis ton espace." action={<Link href="/app" className="btn-dark">Nouvel audit</Link>} />
      {audits.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-ink">Aucun audit pour l&apos;instant</p>
          <p className="mt-2 text-muted">Demande à ton IA : « Maavo, pourquoi mon site ne vend pas ? », ou lance-le depuis l&apos;accueil.</p>
        </div>
      ) : (
        <ul className="card divide-y divide-line">
          {audits.map((a) => (
            <li key={a.id}>
              <Link href={`/app/audits/${a.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-block/60">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">
                    {a.host}
                    {a.competitor && <span className="ml-2 rounded-full bg-block px-2 py-0.5 text-xs font-normal text-muted">Concurrent</span>}
                  </span>
                  <span className="block truncate text-sm text-muted">{a.verdict ?? (a.status === "erreur" ? a.error : "Analyse en cours…")}</span>
                </span>
                <span className="hidden text-sm text-muted sm:block">{dateFr(a.created_at)}</span>
                {a.status === "termine" ? <ScorePill score={a.score} /> : <span className="text-sm text-muted">{a.status === "en_cours" ? "En cours" : "Échec"}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
