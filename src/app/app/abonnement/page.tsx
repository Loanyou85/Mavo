import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";
import { db } from "@/lib/supabase/admin";
import { PageTitle, dateFr } from "@/components/app/ui";
import { euros } from "@/lib/plans";

export const metadata = { title: "Abonnement" };

const ERREURS: Record<string, string> = {
  "aucun-paiement": "Aucun paiement trouvé pour cette adresse : mets d'abord ton forfait à niveau.",
  portail: "L'espace de paiement est momentanément indisponible. Réessaie dans un instant.",
};

export default async function AbonnementPage(props: PageProps<"/app/abonnement">) {
  const user = await requireUser("/app/abonnement");
  const account = await getAccount(user.id, user.email);
  const sp = await props.searchParams;
  const erreur = typeof sp.erreur === "string" ? ERREURS[sp.erreur] : undefined;
  const { data: customer } = await db().from("customers").select("stripe_customer_id").eq("email", user.email).maybeSingle();
  const s = account.subscription;
  const i = account.info;

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Abonnement" />
      {erreur && (
        <p role="alert" className="mb-5 rounded-xl bg-[#fdecec] px-4 py-3 text-sm text-[#8f2a24]">
          {erreur}
        </p>
      )}
      <div className="card p-6">
        {i ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted">Forfait actuel</p>
                <p className="text-2xl font-semibold text-ink">
                  Maavo {i.name}
                  {account.offered && !s && <span className="ml-2 text-base font-normal text-muted">(accès offert)</span>}
                </p>
              </div>
              {s && (
                <p className="text-right text-[15px] text-ink">
                  {euros(s.amount / 100)} / {s.interval === "year" ? "an" : "mois"}
                  {s.current_period_end && (
                    <span className="block text-sm text-muted">
                      {s.cancel_at_period_end ? "Se termine le " : "Prochain paiement le "}
                      {dateFr(s.current_period_end)}
                    </span>
                  )}
                </p>
              )}
            </div>
            {s?.status === "past_due" && (
              <p className="mt-4 rounded-xl bg-[#fdf3dc] px-4 py-3 text-sm text-[#8a5a00]">Le dernier paiement a échoué : mets ta carte à jour.</p>
            )}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-block p-4">
                <p className="text-sm text-muted">Audits ce mois-ci</p>
                <p className="mt-1 text-xl font-semibold">
                  {account.auditsThisMonth} <span className="text-base font-normal text-muted">/ {i.auditsPerMonth}</span>
                </p>
              </div>
              <div className="rounded-xl bg-block p-4">
                <p className="text-sm text-muted">Sites ce mois-ci</p>
                <p className="mt-1 text-xl font-semibold">
                  {account.sitesThisMonth.length} <span className="text-base font-normal text-muted">/ {i.sites}</span>
                </p>
              </div>
              <div className="rounded-xl bg-block p-4">
                <p className="text-sm text-muted">Suivi de l&apos;entonnoir</p>
                <p className="mt-1 text-xl font-semibold">{i.funnel ? "Inclus" : "Forfait Pro"}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center">
            <p className="text-lg font-semibold text-ink">Aucun forfait actif</p>
            <p className="mt-1 text-muted">Sans engagement, résiliable en 1 clic.</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="?offres=2" scroll={false} className="btn-dark">
            {s ? "Changer de forfait" : "Mettre mon forfait à niveau"}
          </Link>
          {customer && (
            <form action="/api/portal" method="post">
              <button type="submit" className="btn-secondary">
                Gérer mon abonnement et mes factures
              </button>
            </form>
          )}
        </div>
        {customer && <p className="mt-3 text-xs text-muted">Résiliation, factures, carte bancaire et changement d&apos;offre se font dans l&apos;espace sécurisé Stripe.</p>}
      </div>
    </div>
  );
}
