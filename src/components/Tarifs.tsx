import Link from "next/link";
import { OFFERS } from "@/lib/constants";
import { CheckoutButton } from "@/components/CheckoutButton";
import { PromptBlock } from "@/components/CopyButton";
import { Fenetre } from "@/components/Fenetre";
import { FunnelBars } from "@/components/FunnelBars";
import { ChampsARemplir } from "@/components/Placeholder";
import { estRempli, etapesHormyx, site } from "@/content/site";

function Prix({ prix, detail }: { prix: string; detail: string }) {
  return (
    <p className="mt-3">
      <span className="text-4xl font-bold tracking-tight">{prix}</span> <span className="text-muted">{detail}</span>
    </p>
  );
}

function Points({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 text-[15px]">
      {items.map((p) => (
        <li key={p} className="flex gap-2.5">
          <span aria-hidden="true" className="mt-0.5 text-accent-ink">✓</span>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

/** Extrait du vrai rapport d'Hormyx. Rien ne s'affiche tant qu'il n'est pas rempli dans src/content/site.ts. */
function ExempleRapport() {
  const r = site.hormyxRapport;
  if (!estRempli(r)) {
    return <ChampsARemplir className="mb-3" titre="Voir un exemple de rapport complet : [À REMPLIR] (hormyxRapport)" />;
  }
  return (
    <Fenetre bouton="Voir un exemple de rapport complet" titre="Extrait du vrai rapport d'Hormyx">
      <section>
        <h4 className="mb-3 font-semibold">Entonnoir</h4>
        <FunnelBars steps={etapesHormyx(r.entonnoir)} />
      </section>
      <section>
        <h4 className="mb-3 font-semibold">Plan en 3 corrections</h4>
        <ol className="list-decimal space-y-2 pl-5 text-[15px]">
          {r.corrections.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      </section>
      <section>
        <PromptBlock title={`Prompt pour la correction n°1 · ${r.outil}`} text={r.prompt} />
      </section>
    </Fenetre>
  );
}

/** Section « Tarifs » (accueil et /tarifs). L'audit express est l'entrée : c'est le seul bouton plein. */
export function Tarifs() {
  const { express, diagnostic, suivi } = OFFERS;
  return (
    <div className="grid gap-4 md:grid-cols-3 md:items-stretch">
      <article className="card relative flex flex-col border-2 border-accent p-6 lg:pt-12">
        <span className="absolute -top-3 left-6 rounded-full bg-accent-ink px-2.5 py-0.5 text-xs font-semibold text-white">
          Commence ici
        </span>
        <h3 className="text-lg">{express.nom}</h3>
        <Prix prix={express.prix} detail={express.detail} />
        <Points items={express.points} />
        <div className="mt-auto pt-6">
          <Link href="/audit" className="btn-primary w-full">
            Lancer mon audit
          </Link>
        </div>
      </article>

      <article className="card flex flex-col p-6 lg:pt-12">
        <h3 className="text-lg">{diagnostic.nom}</h3>
        <Prix prix={diagnostic.prix} detail={diagnostic.detail} />
        <Points items={diagnostic.points} />
        <div className="mt-auto pt-6">
          <ExempleRapport />
          <Link href="/audit?offre=diagnostic" className="btn-secondary w-full">
            Commencer mon diagnostic
          </Link>
          <p className="mt-3 text-center text-[15px] font-semibold">
            Remboursé si on ne trouve aucun problème à corriger.
          </p>
          <p className="mt-1.5 text-center text-sm text-muted">Paiement sécurisé par Stripe. On ne voit jamais ta carte.</p>
          <p className="mt-2 text-center text-xs text-muted">On commence par ton audit (1 min), puis tu passes au paiement.</p>
        </div>
      </article>

      <article className="card flex flex-col p-6">
        <p className="mb-1 text-sm text-muted">Pour ceux qui ont déjà fait leur audit.</p>
        <h3 className="text-lg">{suivi.nom}</h3>
        <Prix prix={suivi.prix} detail={suivi.detail} />
        <p className="mt-1 text-sm text-muted">{suivi.alternative}</p>
        <Points items={suivi.points} />
        <div className="mt-auto space-y-2 pt-6">
          <CheckoutButton plan="suivi_mensuel" className="btn-secondary w-full">
            Démarrer le suivi — 19 €/mois
          </CheckoutButton>
          <CheckoutButton plan="suivi_annuel" className="btn-secondary w-full text-sm">
            ou 149 €/an (12,42 €/mois)
          </CheckoutButton>
        </div>
      </article>
    </div>
  );
}
