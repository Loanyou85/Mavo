import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser, isAdminEmail } from "@/lib/auth";
import { displayName, ensureProfile, getAccount } from "@/lib/account";
import { Logo } from "@/components/Logo";
import { db } from "@/lib/supabase/admin";
import { AppNav } from "@/components/app/AppNav";
import { OffersModal } from "@/components/app/OffersModal";
import { MaavoMark } from "@/components/icons";
import { ExcludeMe } from "@/components/Tracker";

export const metadata = { robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/app");
  const profile = await ensureProfile(user.id, user.email);
  if (!profile.onboarded_at) redirect("/bienvenue");
  // Dernière venue dans l'espace, notée au plus une fois par heure (page admin).
  const seen = profile.last_seen_at;
  if (!seen || Date.now() - new Date(seen).getTime() > 3_600_000) {
    void db().from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("user_id", user.id).then(() => {});
  }
  const account = await getAccount(user.id, user.email);
  const name = displayName(profile, user.email);
  const hasSub = Boolean(account.subscription);

  const upsell =
    !account.tier ? (
      <div className="rounded-2xl border border-accent/25 bg-gradient-to-b from-accent-soft to-white p-4">
        <p className="font-semibold text-ink">Passe à la vitesse supérieure</p>
        <p className="mt-1 text-[13px] leading-snug text-muted">Audits, corrections prêtes à appliquer et suivi de l&apos;entonnoir, dans ton IA.</p>
        <Link href="?offres=1" scroll={false} className="btn-secondary mt-3 min-h-9 w-full text-sm">
          Mettre mon forfait à niveau
        </Link>
      </div>
    ) : account.tier === "starter" && hasSub ? (
      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="font-semibold text-ink">Passe à Pro</p>
        <p className="mt-1 text-[13px] leading-snug text-muted">3 sites, suivi de l&apos;entonnoir et audit des concurrents.</p>
        <Link href="?offres=1&plan=pro_mensuel" scroll={false} className="btn-secondary mt-3 min-h-9 w-full text-sm">
          Mettre mon forfait à niveau
        </Link>
      </div>
    ) : null;

  return (
    <div className="min-h-dvh bg-white lg:flex">
      {isAdminEmail(user.email) && <ExcludeMe />}
      {/* Barre latérale (ordinateur) */}
      <aside className="hidden w-64 shrink-0 p-3 lg:block">
        <div className="sticky top-3 flex h-[calc(100dvh-1.5rem)] flex-col rounded-2xl border border-line bg-[#f7f6f3] p-3">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <MaavoMark className="h-5 w-5" />
            <span className="truncate font-semibold text-ink">{name}</span>
          </div>
          <div className="mt-3 flex-1">
            <AppNav />
          </div>
          {upsell && <div className="mb-3">{upsell}</div>}
          <div className="space-y-0.5 border-t border-line pt-3">
            {isAdminEmail(user.email) && (
              <Link href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] text-ink-soft hover:bg-[#f0efec]">
                Admin
              </Link>
            )}
            <form action="/auth/signout" method="post">
              <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px] text-ink-soft hover:bg-[#f0efec]">
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Barre du haut (mobile) */}
      <div className="border-b border-line px-5 pt-4 pb-3 lg:hidden">
        <div className="flex items-center justify-between">
          <Link href="/app" aria-label="Accueil de ton espace">
            <Logo size={22} />
          </Link>
          {!account.tier ? (
            <Link href="?offres=1" scroll={false} className="btn-dark min-h-9 px-3.5 text-sm">
              Mettre à niveau
            </Link>
          ) : (
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-ink">{account.info?.name}</span>
          )}
        </div>
        <div className="mt-3">
          <AppNav mobile />
        </div>
      </div>

      <main id="contenu" className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:py-10">
        {children}
      </main>

      <Suspense>
        <OffersModal currentTier={account.tier} hasSubscription={hasSub} offered={account.offered} />
      </Suspense>
    </div>
  );
}
