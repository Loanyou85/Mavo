import { isProduction } from "@/lib/env";

/**
 * Emplacement de contenu réel manquant.
 * Visible uniquement en développement ; rien n'est affiché en production.
 */
export function Placeholder({ label, className = "" }: { label: string; className?: string }) {
  if (isProduction) return null;
  return (
    <div
      className={`rounded-[8px] border-2 border-dashed border-[#d6a700] bg-[#fffbea] p-4 text-sm font-medium text-[#5c4300] ${className}`}
    >
      [À REMPLIR : {label}] — masqué en production tant que c&apos;est vide (voir src/content/site.ts).
    </div>
  );
}
