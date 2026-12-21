import type { Metadata } from "next";
import Link from "next/link";
import { stripe } from "@/lib/stripe";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Merci", robots: { index: false, follow: false } };

type Info = { email: string | null; plan: string; auditId: string | null; paid: boolean };

async function readSession(id: string | undefined): Promise<Info | null> {
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id)) return null;
  try {
    // Lecture seule, pour l'affichage. L'enregistrement du paiement est fait par le webhook.
    const s = await stripe().checkout.sessions.retrieve(id);
    return {
      email: s.customer_details?.email ?? s.customer_email ?? null,
      plan: s.metadata?.plan ?? (s.mode === "subscription" ? "suivi_mensuel" : "diagnostic"),
      auditId: s.metadata?.audit_id ?? null,
      paid: s.payment_status === "paid" || s.payment_status === "no_payment_required",
    };
  } catch {
    return null;
  }
}

export default async function MerciPage(props: PageProps<"/merci">) {
  const sp = await props.searchParams;
  const info = await readSession(typeof sp.session_id === "string" ? sp.session_id : undefined);
  const isSuivi = info?.plan?.startsWith("suivi");
  const delai = site.delaiDiagnostic ? `sous ${site.delaiDiagnostic}` : "dès qu'il est prêt";
  const loginHref = `/connexion?next=/app${info?.email ? `&email=${encodeURIComponent(info.email)}` : ""}`;

  return (
    <section className="container-page max-w-2xl py-14 sm:py-20">
      <span aria-hidden="true" className="text-4xl">🎉</span>
      <h1 className="mt-4 text-[36px] leading-tight sm:text-[48px]" style={{ letterSpacing: "-0.04em" }}>
        Merci, c&apos;est bien reçu.
      </h1>

      {info && !info.paid && (
        <p className="mt-4 block-soft p-4 text-[15px]">
          Ton paiement est en cours de confirmation. Tu recevras un e-mail de Stripe dès qu&apos;il est validé.
        </p>
      )}

      <div className="mt-6 space-y-4 text-lg text-muted">
        {isSuivi ? (
          <p>
            Ton suivi démarre. On commence par ton diagnostic complet, puis tu reçois une nouvelle correction et son prompt
            chaque semaine dans ton espace.
          </p>
        ) : (
          <p>Ton diagnostic complet est en préparation. Il s&apos;affiche sur la page de ton audit et dans ton espace {delai}.</p>
        )}
        {info?.email && (
          <p>
            Le reçu et la facture sont envoyés à <strong className="text-ink">{info.email}</strong>.
          </p>
        )}
      </div>

      <ol className="mt-10 space-y-3">
        {!info?.auditId && (
          <li className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">1. Dis-nous quel site analyser</p>
              <p className="text-[15px] text-muted">4 questions, 1 minute. Utilise la même adresse e-mail.</p>
            </div>
            <Link href="/audit" className="btn-primary shrink-0">Remplir l&apos;audit</Link>
          </li>
        )}
        <li className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">{info?.auditId ? "1." : "2."} Ouvre ton espace</p>
            <p className="text-[15px] text-muted">Connexion par lien magique, sans mot de passe.</p>
          </div>
          <Link href={loginHref} className={`${info?.auditId ? "btn-primary" : "btn-secondary"} shrink-0`}>
            Mon espace
          </Link>
        </li>
      </ol>
    </section>
  );
}
