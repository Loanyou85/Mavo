import Link from "next/link";
import { contactEmail } from "@/lib/env";

type Item = { q: string; a: React.ReactNode };

/** FAQ en blocs dépliables (élément natif <details>, sans JavaScript). */
export function Faq() {
  const contact = contactEmail ? (
    <a className="link" href={`mailto:${contactEmail}`}>
      {contactEmail}
    </a>
  ) : (
    "notre adresse de contact (en bas de page)"
  );

  const items: Item[] = [
    {
      q: "Mes données sont-elles protégées ?",
      a: (
        <>
          Ton rapport est privé par défaut : il n&apos;est visible qu&apos;avec ton lien personnel ou depuis ton espace.
          Il ne devient public que si tu cliques sur « Partager mon score », et tu peux le rendre privé à nouveau.
          Tes données servent uniquement à faire ton audit : on ne les vend pas. Tu peux les exporter ou les supprimer à
          tout moment depuis ton espace. Le paiement passe par Stripe : on ne voit jamais ta carte.{" "}
          <Link href="/legal/confidentialite" className="link">
            Politique de confidentialité
          </Link>
        </>
      ),
    },
    {
      q: "Quel outil faut-il ?",
      a: (
        <>
          Aucun en particulier. Le prompt est adapté à l&apos;outil que tu utilises : Lovable, Claude Code, Cursor, Replit, Codex, Bolt ou v0.
          Pour Webflow, Wix et Shopify, tu reçois une liste de modifications à faire à la main.
        </>
      ),
    },
    {
      q: "Et si je n'ai pas de chiffres ?",
      a: (
        <>
          Tous les chiffres sont facultatifs. Sans chiffres, on analyse ton site : message, confiance, action et mobile.
          Avec tes chiffres (même approximatifs), on voit en plus à quelle étape tu perds tes visiteurs.
        </>
      ),
    },
    {
      q: "Remboursement ?",
      a: (
        <>
          Le diagnostic complet est remboursé si on ne trouve aucun problème à corriger. Écris-nous à {contact}. Le
          détail est dans les{" "}
          <Link href="/legal/cgv" className="link">
            CGV
          </Link>
          .
        </>
      ),
    },
    {
      q: "Comment résilier ?",
      a: (
        <>
          Le suivi est sans engagement. Depuis ton espace, onglet <strong>Compte</strong>, clique sur « Gérer mon
          abonnement » : tu résilies en un clic, sans e-mail à envoyer.
        </>
      ),
    },
  ];

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden="true"
              className="inline-block w-3 text-xs text-muted transition-transform group-open:rotate-90 motion-reduce:transition-none"
            >
              ▶
            </span>
            {item.q}
          </summary>
          <div className="pb-5 pl-6 text-[15px] leading-relaxed text-muted">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
