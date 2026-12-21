import Link from "next/link";
import { BrandLink } from "@/components/BrandLink";
import { AppNav } from "@/components/AppNav";

/** En-tête commun à l'espace client et à l'admin : logo, navigation, déconnexion. */
export function AppShell({
  email,
  items,
  badge,
  extraLink,
  children,
}: {
  email: string;
  items: { href: string; label: string }[];
  badge?: string;
  extraLink?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLink />
            {badge && <span className="rounded-full bg-block px-2 py-0.5 text-xs font-semibold text-muted">{badge}</span>}
          </div>
          <div className="flex items-center gap-1">
            {extraLink && (
              <Link href={extraLink.href} className="btn-ghost px-3 text-sm">
                {extraLink.label}
              </Link>
            )}
            <form action="/auth/signout" method="post">
              <button type="submit" className="btn-ghost px-3 text-sm text-muted">
                Déconnexion
              </button>
            </form>
          </div>
        </div>
        <div className="container-page pb-2">
          <AppNav items={items} />
        </div>
      </header>
      <main id="contenu" className="container-page py-8 sm:py-12">
        <p className="mb-6 truncate text-sm text-muted">Connecté avec {email}</p>
        {children}
      </main>
    </>
  );
}
