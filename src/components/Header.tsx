import Link from "next/link";
import { BrandLink } from "@/components/BrandLink";
import { site } from "@/content/site";

export function Header() {
  const showExemples = site.exemples.length > 0;
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <BrandLink />
        <nav aria-label="Navigation principale" className="flex items-center gap-1 sm:gap-2">
          {showExemples && (
            <Link href="/exemples" className="btn-ghost hidden px-3 text-sm sm:inline-flex">
              Exemples
            </Link>
          )}
          <Link href="/tarifs" className="btn-ghost px-3 text-sm">
            Tarifs
          </Link>
          <Link href="/audit" className="btn-primary px-3.5 text-sm">
            Audit gratuit
          </Link>
        </nav>
      </div>
    </header>
  );
}
