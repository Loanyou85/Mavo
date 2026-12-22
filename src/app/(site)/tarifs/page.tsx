import type { Metadata } from "next";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  alternates: { canonical: "/tarifs" },
  title: "Tarifs",
  description: "Audit express à 2,99 €, diagnostic complet à 79 €, ou suivi à 24 €/mois sans engagement.",
};

export default function TarifsPage() {
  return (
    <>
      <section className="container-page pb-12 pt-12 sm:pt-20">
        <div className="mb-10 max-w-2xl">
          <span aria-hidden="true" className="text-3xl">🏷️</span>
          <h1 className="mt-3 text-[40px] leading-[1.05] sm:text-[56px]" style={{ letterSpacing: "-0.04em" }}>
            Tarifs
          </h1>
          <p className="mt-4 text-lg text-muted">
            Le diagnostic complet pour avoir tout le plan d&apos;un coup, ou le suivi pour progresser chaque semaine. Tu veux juste ton score ? L&apos;audit express est à 2,99&nbsp;€.
          </p>
        </div>
        <h2 className="sr-only">Les 3 offres</h2>
        <Pricing />
        <p className="mt-6 text-sm text-muted">
          Prix nets, TVA non applicable (art. 293 B du CGI). Paiement sécurisé par Stripe (carte, Apple Pay, Google Pay). Le suivi se résilie en un clic depuis ton espace.
        </p>
      </section>
      <section className="container-page py-12" aria-labelledby="faq">
        <h2 id="faq" className="section-title mb-8">Questions fréquentes</h2>
        <div className="max-w-3xl">
          <Faq />
        </div>
      </section>
    </>
  );
}
