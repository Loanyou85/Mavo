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

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute -top-3 left-6 rounded-full bg-accent-ink px-2.5 py-0.5 text-xs font-semibold text-white">{children}</span>
  );
}

type Props = {
  auditId?: string;
  accessKey?: string;
  /** L'audit express est déjà débloqué : on ne montre que le diagnostic et le suivi. */
  expressPaye?: boolean;
};

/** Le diagnostic et le suivi en grand ; l'audit express en ligne discrète dessous. */
export function Pricing({ auditId, accessKey, expressPaye = false }: Props) {
  const { express, diagnostic, suivi } = OFFERS;
  return (
    <div>
      <div className="grid gap-x-4 gap-y-7 md:grid-cols-2 md:items-stretch">
        <article className="card relative flex flex-col border-2 border-accent p-6">
          <Badge>{diagnostic.badge}</Badge>
          <h3 className="text-xl">{diagnostic.nom}</h3>
          <p className="mt-1 text-[15px] text-muted">{diagnostic.accroche}</p>
          <p className="mt-3">
            <span className="text-4xl font-bold tracking-tight">{diagnostic.prix}</span>{" "}
            <span className="text-muted">{diagnostic.detail}</span>
          </p>
          <Points items={expressPaye ? diagnostic.points.slice(1) : diagnostic.points} />
          <p className="mt-5 rounded-[8px] bg-block px-3 py-2.5 text-sm">🛡️ {diagnostic.garantie}</p>
          <div className="mt-auto pt-6">
            {auditId ? (
              <CheckoutButton plan="diagnostic" auditId={auditId} accessKey={accessKey}>
                Obtenir mon diagnostic — 79&nbsp;€
              </CheckoutButton>
            ) : (
              <>
                <Link href="/audit?offre=diagnostic" className="btn-primary w-full">
                  Commencer mon diagnostic
                </Link>
                <p className="mt-2 text-center text-xs text-muted">On commence par ton audit (1 min), puis tu passes au paiement.</p>
              </>
            )}
          </div>
        </article>

        <article className="card relative flex flex-col border-2 border-accent p-6">
          <Badge>{suivi.badge}</Badge>
          <h3 className="text-xl">{suivi.nom}</h3>
          <p className="mt-1 text-[15px] text-muted">{suivi.accroche}</p>
          <p className="mt-3">
            <span className="text-4xl font-bold tracking-tight">{suivi.prix}</span>{" "}
            <span className="text-muted">{suivi.detail}</span>
          </p>
          <p className="mt-1 text-sm text-muted">{suivi.alternative}</p>
          <Points items={suivi.points} />
          <div className="mt-auto space-y-2 pt-6">
            <CheckoutButton plan="suivi_mensuel" auditId={auditId} accessKey={accessKey}>
              Démarrer le suivi — 24&nbsp;€/mois
            </CheckoutButton>
            <CheckoutButton plan="suivi_annuel" auditId={auditId} accessKey={accessKey} className="btn-ghost w-full text-sm">
              ou 199 €/an (16,58 €/mois)
            </CheckoutButton>
          </div>
        </article>
      </div>

      {!expressPaye && (
        <article className="card mt-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base">
              {express.nom} · {express.prix} <span className="font-normal text-muted">{express.detail}</span>
            </h3>
            <p className="mt-1 text-sm text-muted">Score sur 100, tes 3 plus gros problèmes et un mini-prompt pour le n°1.</p>
          </div>
          <div className="shrink-0">
            {auditId ? (
              <CheckoutButton plan="audit_express" auditId={auditId} accessKey={accessKey} className="btn-secondary w-full">
                Voir seulement l&apos;audit — 2,99&nbsp;€
              </CheckoutButton>
            ) : (
              <Link href="/audit" className="btn-secondary w-full">
                Lancer mon audit
              </Link>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
