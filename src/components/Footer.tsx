import Link from "next/link";
import { Logo } from "@/components/Logo";
import { contactEmail } from "@/lib/env";
import { site } from "@/content/site";
import { CookieSettingsLink } from "@/components/CookieBanner";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-line bg-white sm:mt-16">
      <div className="container-wide grid gap-8 py-12 sm:grid-cols-[1fr_auto]">
        <div>
          <Link href="/" aria-label="Maavo, accueil" className="inline-flex">
            <Logo size={22} />
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted">
            Le diagnostic qui te dit pourquoi ton SaaS ne vend pas, et quoi corriger en premier.
          </p>
        </div>
        <nav aria-label="Liens du pied de page" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
          <Link className="text-muted hover:text-ink" href="/audit">Audit gratuit</Link>
          <Link className="text-muted hover:text-ink" href="/tarifs">Tarifs</Link>
          <Link className="text-muted hover:text-ink" href="/guides">Guides</Link>
          {site.exemples.length > 0 && <Link className="text-muted hover:text-ink" href="/exemples">Exemples</Link>}
          <Link className="text-muted hover:text-ink" href="/connexion">Mon espace</Link>
          <Link className="text-muted hover:text-ink" href="/legal/mentions-legales">Mentions légales</Link>
          <Link className="text-muted hover:text-ink" href="/legal/cgv">CGV</Link>
          <Link className="text-muted hover:text-ink" href="/legal/confidentialite">Confidentialité</Link>
          <CookieSettingsLink className="text-left text-muted hover:text-ink" />
          {contactEmail && (
            <a className="text-muted hover:text-ink" href={`mailto:${contactEmail}`}>
              Contact
            </a>
          )}
        </nav>
      </div>
      <div className="container-wide pb-10 text-xs text-muted">© {new Date().getFullYear()} Maavo</div>
    </footer>
  );
}
