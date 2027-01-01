import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { contactEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales de vente" updated="31 décembre 2026">
      <p>
        Ces conditions encadrent les services vendus sur maavo.io par Loan You EI, entrepreneur individuel (micro-entreprise),
        SIRET 134 151 075 00014, 1 impasse des Noisetiers, 85640 Mouchamps, France, contact : <a href={`mailto:${contactEmail}`}>{contactEmail}</a>, 07 80 11 05 95.
      </p>
      <section>
        <h2>1. Service</h2>
        <p>
          Maavo est un connecteur (serveur MCP) qui s&apos;ajoute aux outils d&apos;intelligence artificielle compatibles (Claude, Claude Code,
          Lovable, Cursor…). Il audite le site indiqué par le client, attribue un score, classe les problèmes qui freinent les ventes et
          fournit pour chacun une consigne de correction ; il suit aussi les chiffres de l&apos;entonnoir que le client lui communique.
          Le service est accessible par abonnement :
        </p>
        <ul>
          <li>Starter : 19 € par mois ou 190 € par an. 1 site, 20 audits par mois, 3 problèmes et leurs corrections par audit.</li>
          <li>
            Pro : 39 € par mois ou 390 € par an. 3 sites, 100 audits par mois, 5 problèmes et leurs corrections par audit, suivi de
            l&apos;entonnoir, comparaison avant / après, audit de sites concurrents.
          </li>
          <li>Max : 79 € par mois ou 790 € par an. 10 sites, 300 audits par mois, les fonctions Pro et un support prioritaire par e-mail.</li>
        </ul>
        <p>
          Le nombre de sites s&apos;entend par mois civil (sites différents audités dans le mois, hors concurrents). Les audits non utilisés ne
          sont pas reportés. Un audit qui échoue n&apos;est pas décompté. L&apos;utilisation du connecteur suppose un outil d&apos;IA compatible,
          que le client se procure lui-même ; Maavo n&apos;est pas affilié aux éditeurs de ces outils.
        </p>
      </section>
      <section>
        <h2>2. Prix et paiement</h2>
        <p>
          Les prix sont indiqués en euros. TVA non applicable, article 293 B du Code général des impôts : le prix affiché est le
          prix payé. Le paiement se fait en ligne par Stripe (carte bancaire, Apple Pay, Google Pay), à la souscription puis à chaque
          renouvellement. Une facture est envoyée par e-mail et reste disponible dans l&apos;espace client. Il n&apos;y a pas d&apos;essai gratuit.
        </p>
      </section>
      <section>
        <h2>3. Changement d&apos;offre</h2>
        <p>
          Le client peut changer d&apos;offre ou passer du mensuel à l&apos;annuel à tout moment depuis son espace (Abonnement → Gérer mon
          abonnement). La différence est calculée au prorata de la période en cours.
        </p>
      </section>
      <section>
        <h2>4. Renouvellement et résiliation</h2>
        <p>
          L&apos;abonnement se renouvelle automatiquement chaque mois (ou chaque année). Il est sans engagement et se résilie à tout moment
          depuis l&apos;espace client (Abonnement → Gérer mon abonnement). La résiliation prend effet à la fin de la période payée : la
          période en cours n&apos;est pas remboursée et l&apos;accès reste actif jusqu&apos;à sa fin (sous réserve du droit de rétractation
          ci-dessous).
        </p>
      </section>
      <section>
        <h2>5. Droit de rétractation</h2>
        <p>
          Si tu es un consommateur (particulier), tu disposes d&apos;un délai de 14 jours après la souscription pour te rétracter, en
          écrivant à <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Le service commençant immédiatement à ta demande, le
          remboursement est diminué de la part déjà fournie (article L221-25 du Code de la consommation). Les clients professionnels ne
          bénéficient pas du droit de rétractation.
        </p>
      </section>
      <section>
        <h2>6. Responsabilité</h2>
        <p>
          Maavo fournit des recommandations et des prompts. Tu restes responsable des modifications apportées à ton site : vérifie
          les changements avant de les mettre en ligne. Aucun résultat commercial n&apos;est garanti.
        </p>
      </section>
      <section>
        <h2>7. Médiation et litiges</h2>
        <p>
          En cas de difficulté, écris d&apos;abord à {contactEmail} : on cherche une solution amiable. Médiateur de la
          consommation : en cours de désignation. Droit applicable : droit français.
        </p>
      </section>
    </LegalPage>
  );
}
