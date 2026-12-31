import Link from "next/link";
import { Faq, type FaqItem } from "@/components/site/Faq";
import { contactEmail } from "@/lib/env";

export const HOME_FAQ: FaqItem[] = [
  {
    q: "Il faut payer un abonnement Claude ?",
    a: (
      <>
        Non. Les connecteurs personnalisés fonctionnent sur tous les plans de Claude, y compris le gratuit (limité à un connecteur
        personnalisé). Lovable, Cursor et Claude Code acceptent aussi les connecteurs. Seul l&apos;abonnement Maavo est payant.
      </>
    ),
  },
  {
    q: "C'est quoi, un connecteur MCP ?",
    a: (
      <>
        Une prise standard qui permet à ton IA (Claude, Lovable, Cursor…) d&apos;utiliser un service extérieur. Une fois Maavo branché,
        tu écris « Maavo, pourquoi mon site ne vend pas ? » et ton IA appelle Maavo, reçoit l&apos;audit et peut appliquer les
        corrections. Tu ne quittes jamais ton outil.
      </>
    ),
  },
  {
    q: "Quelle différence avec demander directement à Claude ?",
    a: (
      <>
        Maavo ouvre ton site dans un vrai navigateur, comme un visiteur sur téléphone (même les sites Lovable, construits en
        JavaScript). Il applique toujours la même méthode (message, confiance, action, mobile), garde l&apos;historique de tes audits,
        de tes corrections et de ton entonnoir, et te donne une seule priorité à la fois au lieu de trente conseils.
      </>
    ),
  },
  {
    q: "Ça marche avec ChatGPT ou une autre IA ?",
    a: (
      <>
        Maavo fonctionne avec tous les outils qui acceptent un connecteur MCP distant : Claude, Claude Code, Lovable, Cursor, et
        d&apos;autres. Le guide pas à pas est sur la page{" "}
        <Link href="/installer" className="link">
          Installer
        </Link>
        .
      </>
    ),
  },
  {
    q: "Mon site est sur Webflow, Wix ou Shopify ?",
    a: (
      <>
        Branche Maavo dans Claude et donne l&apos;adresse de ton site : l&apos;audit est le même, et les corrections arrivent sous forme
        de liste de modifications à faire à la main dans ton éditeur.
      </>
    ),
  },
  {
    q: "Il y a un essai gratuit ?",
    a: (
      <>
        Non, mais l&apos;abonnement est sans engagement : tu résilies en 1 clic depuis ton compte, et tu gardes l&apos;accès jusqu&apos;à la
        fin de la période payée.
      </>
    ),
  },
  {
    q: "Puis-je annuler à tout moment ?",
    a: (
      <>
        Oui. Dans ton espace, rubrique Abonnement, « Gérer mon abonnement » : résiliation, factures, changement d&apos;offre ou de
        carte, sans e-mail à envoyer.
        {contactEmail && (
          <>
            {" "}
            Une question ?{" "}
            <a href={`mailto:${contactEmail}`} className="link">
              {contactEmail}
            </a>
          </>
        )}
      </>
    ),
  },
];

export function HomeFaq() {
  return <Faq items={HOME_FAQ} />;
}
