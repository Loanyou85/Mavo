import Link from "next/link";
import { Logo } from "@/components/Logo";

/** Logo cliquable vers l'accueil : 24 px sur mobile, 28 px à partir de 640 px. */
export function BrandLink({ href = "/", variant = "dark" }: { href?: string; variant?: "dark" | "light" }) {
  return (
    <Link href={href} aria-label="Maavo, accueil" className="inline-flex items-center py-2">
      <span className="sm:hidden">
        <Logo size={24} variant={variant} />
      </span>
      <span className="hidden sm:inline">
        <Logo size={28} variant={variant} />
      </span>
    </Link>
  );
}
