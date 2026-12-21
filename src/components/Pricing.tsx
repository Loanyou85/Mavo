import Link from "next/link";
import { OFFERS } from "@/lib/constants";
import { CheckoutButton } from "@/components/CheckoutButton";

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

/** Les 3 offres. La carte « Suivi » est mise en avant. */
export function Pricing({ auditId, accessKey }: { auditId?: string; accessKey?: string }) {
  const { express, diagnostic, suivi } = OFFERS;
  return (
    <div className="grid gap-4 md:grid-cols-3 md:items-stretch">
      <article className="card flex flex-col p-6">
        <h3 className="text-lg">{express.nom}</h3>
        <p className="mt-3">
          <span className="text-4xl font-bold tracking-tight">{express.prix}</span>{" "}
          <span className="text-muted">{express.detail}</span>
        </p>
        <Points items={express.points} />
        <div className="mt-auto pt-6">
          <Link href="/audit" className="btn-secondary w-full">
            Lancer mon audit
          </Link>
        </div>
      </article>

      <article className="card flex flex-col p-6">
        <h3 className="text-lg">{diagnostic.nom}</h3>
        <p className="mt-3">
          <span className="text-4xl font-bold tracking-tight">{diagnostic.prix}</span>{" "}
          <span className="text-muted">{diagnostic.detail}</span>
        </p>
        <Points items={diagnostic.points} />
        <p className="mt-5 rounded-[8px] bg-block px-3 py-2.5 text-sm">🛡️ {diagnostic.garantie}</p>
        <div className="mt-auto pt-6">
          {auditId ? (
            <CheckoutButton plan="diagnostic" auditId={auditId} accessKey={accessKey} className="btn-secondary w-full">
              Obtenir le diagnostic — 79 €
            </CheckoutButton>
          ) : (
            <>
              <Link href="/audit?offre=diagnostic" className="btn-secondary w-full">
                Commencer mon diagnostic
              </Link>
              <p className="mt-2 text-center text-xs text-muted">On commence par ton audit (1 min), puis tu passes au paiement.</p>
            </>
          )}
        </div>
      </article>

      <article className="card relative flex flex-col border-2 border-accent p-6">
        <span className="absolute -top-3 left-6 rounded-full bg-accent-ink px-2.5 py-0.5 text-xs font-semibold text-white">
          Le plus complet
        </span>
        <h3 className="text-lg">{suivi.nom}</h3>
        <p className="mt-3">
          <span className="text-4xl font-bold tracking-tight">{suivi.prix}</span>{" "}
          <span className="text-muted">{suivi.detail}</span>
        </p>
        <p className="mt-1 text-sm text-muted">{suivi.alternative}</p>
        <Points items={suivi.points} />
        <div className="mt-auto space-y-2 pt-6">
          <CheckoutButton plan="suivi_mensuel" auditId={auditId} accessKey={accessKey}>
            Démarrer le suivi — 24 €/mois
          </CheckoutButton>
          <CheckoutButton plan="suivi_annuel" auditId={auditId} accessKey={accessKey} className="btn-ghost w-full text-sm">
            ou 199 €/an (16,58 €/mois)
          </CheckoutButton>
        </div>
      </article>
    </div>
  );
}
