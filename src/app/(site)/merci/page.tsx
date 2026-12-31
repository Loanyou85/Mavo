import type { Metadata } from "next";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";
import { IconCheck } from "@/components/icons";
import { RefreshUntil } from "@/components/app/RefreshUntil";

export const metadata: Metadata = { title: "Merci", robots: { index: false } };

export default async function MerciPage() {
  const user = await getUser();
  const account = user ? await getAccount(user.id, user.email).catch(() => null) : null;
  const active = Boolean(account?.subscription);

  return (
    <section className="glow-top -mt-16 pt-16 sm:-mt-20 sm:pt-20">
      <div className="container-narrow py-16 text-center sm:py-24">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-ink text-white">
          <IconCheck className="h-7 w-7" />
        </span>
        <h1 className="title-lg mt-6">Merci, c&apos;est parti</h1>
        {active ? (
          <p className="mx-auto mt-4 max-w-lg text-lg text-muted">
            Ton offre {account?.info?.name} est active. Branche Maavo sur ton IA et demande-lui : « Maavo, pourquoi mon site ne vend pas ? »
          </p>
        ) : (
          <>
            <p className="mx-auto mt-4 max-w-lg text-lg text-muted">
              Ton paiement est validé. On active ton offre : ça prend quelques secondes.
            </p>
            <RefreshUntil done={false} />
          </>
        )}
        <div className="mt-9 flex flex-col items-center gap-3">
          <Link href="/app/connecteur" className="btn-dark btn-lg">
            Brancher Maavo sur mon IA
          </Link>
          <Link href="/app" className="link text-[15px]">
            Aller à mon espace
          </Link>
        </div>
        <p className="mt-8 text-sm text-muted">Ta facture t&apos;arrive par e-mail. Tu la retrouves aussi dans ton espace, rubrique Abonnement.</p>
      </div>
    </section>
  );
}
