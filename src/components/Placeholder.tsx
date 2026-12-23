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

/** Texte prêt, avec ses crochets à remplir. Même règle : visible seulement en développement. */
export function ChampsARemplir({ titre, champs = [], className = "" }: { titre: string; champs?: [string, string][]; className?: string }) {
  if (isProduction) return null;
  return (
    <div className={`rounded-[8px] border-2 border-dashed border-[#d6a700] bg-[#fffbea] p-4 text-sm text-[#5c4300] ${className}`}>
      <p className="font-semibold">{titre}</p>
      {champs.length > 0 && (
        <ul className="mt-2 space-y-1">
          {champs.map(([nom, crochet]) => (
            <li key={nom}>
              {nom} : [{crochet}]
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
