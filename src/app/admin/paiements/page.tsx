import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { stripeStatus } from "@/lib/stripe-setup";
import { siteUrl } from "@/lib/env";
import { StripeSetupForm } from "@/components/StripeSetupForm";

export const metadata: Metadata = { title: "Paiements" };
export const dynamic = "force-dynamic";

function Row({ ok, label, detail }: { ok: boolean; label: string; detail?: string }) {
  return (
    <li className="flex gap-3 py-2.5">
      <span aria-hidden="true">{ok ? "✅" : "⬜"}</span>
      <div>
        <p className={ok ? "" : "font-semibold"}>{label}</p>
        {detail && <p className="text-sm text-muted break-all">{detail}</p>}
      </div>
    </li>
  );
}

export default async function Paiements() {
  await requireAdmin();
  const s = await stripeStatus();
  const pricesOk = Object.values(s.prices).every(Boolean);
  const webhookOk = s.webhook.exists && s.webhook.missingEvents.length === 0;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl">Paiements</h1>
        <p className="mt-1 text-muted">
          {s.mode === "absent"
            ? "Aucune clé Stripe n'est posée."
            : s.mode === "test"
              ? "Stripe en mode test : aucun vrai paiement (carte de test 4242 4242 4242 4242)."
              : "Stripe en mode réel : les paiements sont encaissés."}
        </p>
      </div>

      {s.error && (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">
          Stripe répond : {s.error}
        </p>
      )}

      <section className="card p-5 sm:p-6" aria-labelledby="etat">
        <h2 id="etat" className="text-lg">Ce qu&apos;il faut pour encaisser</h2>
        <ul className="mt-3 divide-y divide-line">
          <Row ok={s.mode !== "absent"} label="Clé secrète Stripe (STRIPE_LIVE_SECRET_KEY en mode réel)" />
          <Row
            ok={pricesOk}
            label="Les 4 prix : 2,99 € et 79 € uniques, 24 €/mois, 199 €/an"
            detail={pricesOk ? undefined : "Créés par le bouton ci-dessous."}
          />
          <Row ok={s.portal} label="Portail client (résiliation, factures, changement de carte)" />
          <Row
            ok={webhookOk}
            label="Webhook avec les 6 événements"
            detail={s.webhookUrl + (s.webhook.exists && !webhookOk ? ` · manque : ${s.webhook.missingEvents.join(", ")}` : "")}
          />
          <Row
            ok={s.webhookSecretSet}
            label="Secret du webhook enregistré"
            detail={s.webhookSecretSet ? undefined : "Enregistré automatiquement au déploiement ou par le bouton ci-dessous."}
          />
          <Row
            ok={s.siteIsPublic}
            label="Adresse publique du site"
            detail={`${siteUrl} · Stripe doit pouvoir l'appeler : pas de protection Vercel (connexion obligatoire) sur cette adresse.`}
          />
        </ul>
      </section>

      <section className="card p-5 sm:p-6" aria-labelledby="config">
        <h2 id="config" className="text-lg">Configurer à nouveau</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Tout se configure déjà à chaque mise en production. Ce bouton refait la même chose à la demande : il crée ce
          qui manque, et garde ce qui existe.
        </p>
        <StripeSetupForm webhookExists={s.webhook.exists} />
      </section>
    </div>
  );
}
