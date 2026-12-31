import Link from "next/link";
import { Logo } from "@/components/Logo";
import { contactEmail } from "@/lib/env";

const cols: { title: string; links: [string, string][] }[] = [
  {
    title: "Produit",
    links: [
      ["/", "Accueil"],
      ["/tarifs", "Tarifs"],
      ["/installer", "Installer le connecteur"],
      ["/connexion", "Se connecter"],
    ],
  },
  {
    title: "Fonctionnalités",
    links: [
      ["/#audit", "Audit de site"],
      ["/#correction", "Corrections prêtes à appliquer"],
      ["/#entonnoir", "Suivi de l'entonnoir"],
      ["/#outils", "Audit des concurrents"],
    ],
  },
  {
    title: "Fonctionne avec",
    links: [
      ["/installer#claude", "Claude"],
      ["/installer#lovable", "Lovable"],
      ["/installer#cursor", "Cursor"],
      ["/installer#claude-code", "Claude Code"],
    ],
  },
  {
    title: "Légal",
    links: [
      ["/legal/mentions-legales", "Mentions légales"],
      ["/legal/cgv", "CGV"],
      ["/legal/confidentialite", "Confidentialité"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container-page grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Logo size={26} variant="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Le connecteur qui dit pourquoi ton SaaS ne vend pas, et corrige le site directement là où tu codes.
          </p>
          {contactEmail && (
            <a href={`mailto:${contactEmail}`} className="mt-4 inline-block text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">
              {contactEmail}
            </a>
          )}
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">{c.title}</p>
            <ul className="mt-4 space-y-3">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-[15px] text-white/85 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-[13px] text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Maavo. Tous droits réservés.</p>
          <p>Claude, Lovable et Cursor sont des marques de leurs propriétaires respectifs. Maavo n&apos;y est pas affilié.</p>
        </div>
      </div>
    </footer>
  );
}
