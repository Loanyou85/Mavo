import type { Metadata } from "next";
import Link from "next/link";
import type Stripe from "stripe";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe";
import { formatDate, formatEuros, getSubscription, isActive } from "@/lib/client-data";

export const metadata: Metadata = { title: "Compte" };

const ERRORS: Record<string, string> = {
  "aucun-paiement": "Aucun paiement n'est lié à cette adresse : il n'y a rien à gérer pour l'instant.",
  portail: "Le portail de paiement est momentanément indisponible. Réessaie dans un instant.",
  confirmation: "Pour supprimer ton compte, tape SUPPRIMER dans le champ de confirmation.",
  "abonnement-actif": "Résilie d'abord ton abonnement (bouton « Gérer mon abonnement »), puis supprime ton compte.",
};

const STATUS: Record<string, string> = {
  active: "Actif",
  trialing: "Période d'essai",
  past_due: "Paiement en retard",
  canceled: "Résilié",
  unpaid: "Impayé",
  incomplete: "Incomplet",
  incomplete_expired: "Expiré",
  paused: "En pause",
};

async function listInvoices(email: string): Promise<Stripe.Invoice[]> {
  const { data: c } = await db().from("customers").select("stripe_customer_id").eq("email", email).maybeSingle();
  if (!c) return [];
  try {
    const res = await stripe().invoices.list({ customer: c.stripe_customer_id, limit: 24 });
    return res.data.filter((i) => i.status === "paid" || i.status === "open");
  } catch {
    return [];
  }
}

export default async function Compte(props: PageProps<"/app/compte">) {
  const user = await requireUser("/app/compte");
  const sp = await props.searchParams;
  const [sub, invoices] = await Promise.all([getSubscription(user.email), listInvoices(user.email)]);
  const err = typeof sp.erreur === "string" ? ERRORS[sp.erreur] : null;

  return (
    <div className="max-w-3xl space-y-10">
      <h1 className="text-3xl">Compte</h1>
      {err && (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">
          {err}
        </p>
      )}

      <section aria-labelledby="abo" className="card p-5 sm:p-6">
        <h2 id="abo" className="text-lg">💳 Abonnement</h2>
        {sub?.offert ? (
          <p className="mt-3 text-[15px]">
            <strong>Accès complet offert</strong> : suivi et diagnostic inclus, sans paiement ni date de fin.
          </p>
        ) : sub ? (
          <div className="mt-3 space-y-1 text-[15px]">
            <p>
              Suivi {sub.interval === "year" ? "annuel" : "mensuel"} · {formatEuros(sub.amount)}/{sub.interval === "year" ? "an" : "mois"} ·{" "}
              <strong>{STATUS[sub.status] ?? sub.status}</strong>
            </p>
            {isActive(sub) && sub.current_period_end && (
              <p className="text-muted">
                {sub.cancel_at_period_end ? "Se termine le " : "Prochain renouvellement le "}
                {formatDate(sub.current_period_end)}.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3 text-muted">
            Pas d&apos;abonnement en cours. <Link href="/tarifs" className="link">Voir le suivi</Link>
          </p>
        )}
        <form action="/api/portal" method="post" className="mt-5">
          <button type="submit" className="btn-secondary">
            Gérer mon abonnement, mon moyen de paiement ou résilier
          </button>
        </form>
        <p className="hint mt-2">Ouvre le portail sécurisé Stripe. La résiliation se fait en un clic.</p>
      </section>

      <section aria-labelledby="factures" className="card p-5 sm:p-6">
        <h2 id="factures" className="text-lg">🧾 Factures</h2>
        {invoices.length === 0 ? (
          <p className="mt-3 text-muted">Aucune facture pour l&apos;instant.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {invoices.map((inv) => (
              <li key={inv.id} className="flex items-center justify-between gap-3 py-3 text-[15px]">
                <span>
                  {formatDate(new Date(inv.created * 1000).toISOString())} · {formatEuros(inv.amount_paid || inv.amount_due)}
                  {inv.number ? <span className="text-muted"> · n° {inv.number}</span> : null}
                </span>
                {inv.hosted_invoice_url && (
                  <a href={inv.hosted_invoice_url} target="_blank" rel="noopener noreferrer" className="link shrink-0 text-sm">
                    Voir
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="donnees" className="card p-5 sm:p-6">
        <h2 id="donnees" className="text-lg">🗄️ Mes données</h2>
        <p className="mt-2 text-[15px] text-muted">Télécharge tout ce que Maavo sait de toi, au format JSON.</p>
        <a href="/api/account/export" className="btn-secondary mt-4" download>
          Exporter mes données
        </a>

        <div className="mt-8 border-t border-line pt-6">
          <h3 className="text-base">Supprimer mon compte</h3>
          <p className="mt-1 text-[15px] text-muted">
            Supprime ton compte, tes rapports, ton entonnoir et tes corrections. Irréversible. Les factures sont conservées
            (obligation légale).
          </p>
          <form action="/api/account/delete" method="post" className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="confirmation" className="label">
                Tape SUPPRIMER pour confirmer
              </label>
              <input id="confirmation" name="confirmation" className="field sm:w-56" autoComplete="off" autoCapitalize="characters" />
            </div>
            <button type="submit" className="btn border border-danger/40 bg-white text-danger hover:bg-[#fef3f2]">
              Supprimer définitivement
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
