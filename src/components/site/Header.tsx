import Link from "next/link";
import { Logo } from "@/components/Logo";
import { IconChevronDown } from "@/components/icons";

/** Barre du haut du site public. Connecté : « Mon espace » à la place de « Démarrer ». */
export function Header({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="relative z-20">
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <Link href="/" aria-label="Maavo, accueil" className="rounded-md">
          <Logo size={26} />
        </Link>
        <nav aria-label="Navigation principale" className="flex items-center sm:gap-2">
          <div className="group relative hidden md:block">
            <button type="button" className="btn-ghost gap-1 px-3 text-[15px] font-medium text-ink-soft" aria-haspopup="true">
              Fonctionnalités <IconChevronDown />
            </button>
            <div className="invisible absolute left-1/2 top-full z-30 w-72 -translate-x-1/2 pt-2 opacity-0 transition-all group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="card p-2">
                {[
                  ["#audit", "Audit en 1 minute", "Score sur 100 et problèmes classés"],
                  ["#correction", "Corrections appliquées", "Directement dans ton code"],
                  ["#entonnoir", "Suivi de l'entonnoir", "Semaine après semaine"],
                  ["#outils", "Partout où tu codes", "Claude, Lovable, Cursor…"],
                ].map(([href, t, d]) => (
                  <a key={href} href={`/${href}`} className="block rounded-lg px-3 py-2.5 hover:bg-block">
                    <span className="block text-sm font-semibold text-ink">{t}</span>
                    <span className="block text-[13px] text-muted">{d}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <Link href="/tarifs" className="btn-ghost px-2 text-sm font-medium text-ink-soft sm:px-3 sm:text-[15px]">
            Tarifs
          </Link>
          {loggedIn ? (
            <Link href="/app" className="btn-dark min-h-10 px-4 text-[15px]">
              Mon espace
            </Link>
          ) : (
            <>
              <Link href="/connexion" className="btn-ghost px-2 max-[359px]:hidden text-sm font-medium text-ink-soft sm:px-3 sm:text-[15px]">
                <span className="sm:hidden">Connexion</span>
                <span className="hidden sm:inline">Se connecter</span>
              </Link>
              <Link href="/connexion?inscription=1" className="btn-dark min-h-10 px-3 text-sm sm:px-4 sm:text-[15px]">
                Démarrer
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
