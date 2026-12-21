"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { BrandLink } from "@/components/BrandLink";

const LINKS = [
  { href: "/#comment", label: "Comment ça marche ?" },
  { href: "/#fonctionnalites", label: "Fonctionnalités" },
  { href: "/#resultats", label: "Résultats" },
  { href: "/#tarifs", label: "Tarifs" },
  { href: "/#faq", label: "FAQ" },
];

/**
 * Barre de navigation flottante, aux bords arrondis.
 * Sur l'accueil, tant qu'on est sur le fond sombre du haut, elle est en verre sombre ;
 * ensuite (et sur les autres pages), elle est claire.
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [enHaut, setEnHaut] = useState(true);
  const menuId = useId();
  const dark = pathname === "/" && enHaut;

  useEffect(() => {
    // Sombre tant que la barre survole le haut sombre de l'accueil (bandeau + « Comment ça marche »).
    const onScroll = () => {
      const finSombre = document.getElementById("comment")?.getBoundingClientRect().bottom;
      setEnHaut(finSombre === undefined ? window.scrollY < 520 : finSombre > 90);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ferme le menu mobile à chaque changement de page.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation avec la navigation
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky inset-x-0 top-0 z-40 pt-3 sm:pt-4">
      <div className="container-wide">
        <div
          className={`rounded-2xl border backdrop-blur-md transition-colors duration-300 ${
            dark
              ? "border-white/12 bg-white/[0.04] text-white"
              : "border-line/80 bg-white/90 text-ink shadow-[0_1px_2px_rgba(15,15,15,0.04),0_8px_24px_-12px_rgba(15,15,15,0.08)]"
          }`}
        >
          <div className="flex h-16 items-center justify-between gap-4 pl-4 pr-2.5 sm:pl-6 sm:pr-3">
            <BrandLink variant={dark ? "light" : "dark"} />

            <nav aria-label="Navigation principale" className="hidden lg:block">
              <ul className="flex items-center gap-7 text-[15px] font-medium">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={`transition-colors ${dark ? "text-white/75 hover:text-white" : "text-muted hover:text-ink"}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <Link href="/connexion" className={`btn hidden min-h-10 rounded-xl border px-4 text-sm sm:inline-flex ${dark ? "border-white bg-white text-ink hover:bg-white/90" : "border-line bg-white text-ink hover:bg-block"}`}>
                Se connecter
              </Link>
              <Link href="/audit" className="btn-primary min-h-10 rounded-xl px-4 text-sm">
                Audit gratuit
              </Link>
              <button
                type="button"
                className={`btn min-h-10 w-10 rounded-xl px-0 lg:hidden ${dark ? "text-white hover:bg-white/10" : "text-ink hover:bg-block"}`}
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((o) => !o)}
              >
                <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
                <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
                </svg>
              </button>
            </div>
          </div>

          {open && (
            <nav id={menuId} aria-label="Menu" className={`border-t px-3 pb-3 pt-2 lg:hidden ${dark ? "border-white/10" : "border-line"}`}>
              <ul className="grid gap-0.5 text-[15px] font-medium">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={() => setOpen(false)} className={`block rounded-lg px-3 py-2.5 ${dark ? "text-white/85 hover:bg-white/10" : "text-ink hover:bg-block"}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li className="sm:hidden">
                  <Link href="/connexion" className={`block rounded-lg px-3 py-2.5 ${dark ? "text-white/85 hover:bg-white/10" : "text-ink hover:bg-block"}`}>
                    Se connecter
                  </Link>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
