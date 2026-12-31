import type { Metadata } from "next";
import { PricingCards } from "@/components/PricingCards";
import { Faq } from "@/components/site/Faq";
import { HOME_FAQ } from "@/components/site/HomeFaq";
import { getUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Le connecteur Maavo dès 19 € par mois : audits, corrections prêtes à appliquer et suivi de l'entonnoir. Annuel : 2 mois offerts.",
};

export default async function TarifsPage() {
  const user = await getUser();
  const account = user ? await getAccount(user.id, user.email).catch(() => null) : null;
  return (
    <>
      <section className="glow-top -mt-16 pt-16 sm:-mt-20 sm:pt-20">
        <div className="container-page pt-10 pb-16 sm:pt-14">
          <div className="text-center">
            <p className="eyebrow">Tarifs</p>
            <h1 className="title-lg mt-3">
              Un connecteur, <span className="mark">trois offres</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              Sans engagement. Paie à l&apos;année et profite de 2 mois offerts.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-5xl">
            <PricingCards loggedIn={Boolean(user)} currentTier={account?.subscription ? account.tier : null} />
          </div>
        </div>
      </section>
      <section className="container-page pb-24">
        <h2 className="title-md mb-8 text-center">Questions fréquentes</h2>
        <Faq items={HOME_FAQ} />
      </section>
    </>
  );
}
