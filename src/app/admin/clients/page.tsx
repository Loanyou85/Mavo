import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { formatDate, formatEuros, mondayOf } from "@/lib/client-data";
import type { Payment, Subscription } from "@/lib/types";
import { addFix } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Clients & revenus" };

const PRODUCT: Record<string, string> = { diagnostic: "Diagnostic", suivi_mensuel: "Suivi mensuel", suivi_annuel: "Suivi annuel" };
const LIVE = ["active", "past_due"];

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default async function AdminClients(props: PageProps<"/admin/clients">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();

  const [{ data: pays }, { data: subsData }, { count: customerCount }] = await Promise.all([
    db().from("payments").select("*").order("created_at", { ascending: false }).limit(300),
    db().from("subscriptions").select("*").order("created_at", { ascending: false }),
    db().from("customers").select("email", { count: "exact", head: true }),
  ]);
  const payments = (pays ?? []) as Payment[];
  const subs = (subsData ?? []) as Subscription[];

  const revenueMonth = payments.filter((p) => p.status === "paye" && p.created_at >= monthStart).reduce((s, p) => s + p.amount, 0);
  const live = subs.filter((s) => LIVE.includes(s.status));
  const mrr = live.reduce((s, x) => s + (x.interval === "year" ? x.amount / 12 : x.amount), 0);
  const churnedMonth = subs.filter((s) => s.canceled_at && s.canceled_at >= monthStart).length;
  const scheduled = live.filter((s) => s.cancel_at_period_end).length;

  return (
    <div className="space-y-10">
      <h1 className="text-3xl">Clients & revenus</h1>
      {sp.ok === "correction" && <p role="status" className="rounded-[8px] bg-accent-soft p-4 text-sm">Correction ajoutée dans l&apos;espace du client.</p>}
      {sp.erreur === "correction" && <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">E-mail, titre et prompt sont obligatoires.</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Chiffre d'affaires du mois" value={formatEuros(revenueMonth)} hint="Paiements encaissés, hors remboursements" />
        <Kpi label="MRR" value={formatEuros(Math.round(mrr))} hint={`${live.length} abonnement${live.length > 1 ? "s" : ""} actif${live.length > 1 ? "s" : ""} (annuel ÷ 12)`} />
        <Kpi label="Résiliations du mois" value={String(churnedMonth)} hint={`${scheduled} résiliation${scheduled > 1 ? "s" : ""} programmée${scheduled > 1 ? "s" : ""}`} />
        <Kpi label="Clients" value={String(customerCount ?? 0)} hint="Au moins un paiement" />
      </div>

      <section aria-labelledby="abonnes">
        <h2 id="abonnes" className="mb-3 text-xl">Abonnements</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Client</th>
                <th scope="col" className="py-2 pr-3 font-medium">Formule</th>
                <th scope="col" className="py-2 pr-3 font-medium">Statut</th>
                <th scope="col" className="py-2 pr-3 font-medium">Depuis</th>
                <th scope="col" className="py-2 font-medium">Fin de période</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.stripe_subscription_id} className="border-b border-line">
                  <td className="break-all py-2.5 pr-3">{s.email ?? "—"}</td>
                  <td className="py-2.5 pr-3">{formatEuros(s.amount)}/{s.interval === "year" ? "an" : "mois"}</td>
                  <td className="py-2.5 pr-3">{s.status}{s.cancel_at_period_end && LIVE.includes(s.status) ? " · résiliation programmée" : ""}</td>
                  <td className="py-2.5 pr-3">{formatDate(s.created_at)}</td>
                  <td className="py-2.5">{s.current_period_end ? formatDate(s.current_period_end) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {subs.length === 0 && <p className="mt-4 text-muted">Aucun abonnement pour l&apos;instant.</p>}
        </div>
      </section>

      <section aria-labelledby="paiements">
        <h2 id="paiements" className="mb-3 text-xl">Derniers paiements</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                <th scope="col" className="py-2 pr-3 font-medium">Client</th>
                <th scope="col" className="py-2 pr-3 font-medium">Produit</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Montant</th>
                <th scope="col" className="py-2 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {payments.slice(0, 50).map((p) => (
                <tr key={p.id} className="border-b border-line">
                  <td className="py-2.5 pr-3">{formatDate(p.created_at)}</td>
                  <td className="break-all py-2.5 pr-3">{p.email ?? "—"}</td>
                  <td className="py-2.5 pr-3">{PRODUCT[p.product] ?? p.product}</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{formatEuros(p.amount)}</td>
                  <td className="py-2.5">{p.status === "paye" ? "Payé" : "Remboursé"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && <p className="mt-4 text-muted">Aucun paiement pour l&apos;instant.</p>}
        </div>
      </section>

      <section aria-labelledby="ajout" className="card max-w-3xl p-5 sm:p-6">
        <h2 id="ajout" className="text-lg">➕ Ajouter une correction (suivi hebdomadaire)</h2>
        <form action={addFix} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor="fx-email" className="label">E-mail du client</label>
              <input id="fx-email" name="email" type="email" required className="field" list="clients-actifs" />
              <datalist id="clients-actifs">
                {live.map((s) => s.email && <option key={s.stripe_subscription_id} value={s.email} />)}
              </datalist>
            </div>
            <div>
              <label htmlFor="fx-week" className="label">Semaine du</label>
              <input id="fx-week" name="week_of" type="date" defaultValue={mondayOf()} className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="fx-title" className="label">Titre</label>
            <input id="fx-title" name="title" required className="field" />
          </div>
          <div>
            <label htmlFor="fx-why" className="label">Pourquoi (une phrase)</label>
            <input id="fx-why" name="why" className="field" />
          </div>
          <div>
            <label htmlFor="fx-prompt" className="label">Prompt (ou modifications à la main)</label>
            <textarea id="fx-prompt" name="prompt" required rows={8} className="field py-3 font-mono text-[13px]" />
          </div>
          <button type="submit" className="btn-primary">Ajouter la correction</button>
        </form>
      </section>
    </div>
  );
}
