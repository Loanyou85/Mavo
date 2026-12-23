import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { contactEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales de vente" updated="21 décembre 2026">
      <p>
        Ces conditions encadrent les services vendus sur maavo.io par Loan You EI, entrepreneur individuel (micro-entreprise),
        SIRET 134 151 075 00014, 1 impasse des Noisetiers, 85640 Mouchamps, France, contact : <a href={`mailto:${contactEmail}`}>{contactEmail}</a>, 07 80 11 05 95.
      </p>
      <section>
        <h2>1. Services</h2>
        <ul>
          <li>Audit express : 2,99 €, paiement unique. Score sur 100, 3 problèmes, un mini-prompt pour le problème n°1, affichés dès le paiement.</li>
          <li>
            Diagnostic complet : 39 €, paiement unique. Audit, analyse de l&apos;entonnoir, plan d&apos;action en 3
            corrections et prompt complet (ou liste de modifications à faire à la main pour Webflow, Wix, Shopify). Délai de
            livraison : immédiat. Le diagnostic est rédigé automatiquement juste après le paiement et s&apos;affiche en quelques
            minutes sur la page de l&apos;audit et dans l&apos;espace client. En cas d&apos;incident technique, il est livré sous
            24&nbsp;h.
          </li>
          <li>
            Suivi : 19 € par mois sans engagement, ou 149 € par an. Diagnostic inclus, entonnoir mis à jour chaque
            semaine, une nouvelle correction et son prompt chaque semaine, historique de progression.
          </li>
        </ul>
      </section>
      <section>
        <h2>2. Prix et paiement</h2>
        <p>
          Les prix sont indiqués en euros. TVA non applicable, article 293 B du Code général des impôts : le prix affiché est le
          prix payé. Le paiement se fait en ligne par
          Stripe (carte bancaire, Apple Pay, Google Pay). Une facture est envoyée par e-mail.
        </p>
      </section>
      <section>
        <h2>3. Garantie du diagnostic complet</h2>
        <p>
          Si nous ne trouvons aucun problème à corriger sur ton site, le diagnostic complet est intégralement remboursé.
          Demande à adresser à <a href={`mailto:${contactEmail}`}>{contactEmail}</a> dans un délai de 14 jours après la livraison.
        </p>
      </section>
      <section>
        <h2>4. Abonnement « Suivi » et résiliation</h2>
        <p>
          L&apos;abonnement se renouvelle automatiquement chaque mois (ou chaque année). Il est sans engagement et se résilie à
          tout moment depuis l&apos;espace client (Compte → Gérer mon abonnement). La résiliation prend effet à la fin de la
          période payée : la période en cours n&apos;est pas remboursée et l&apos;accès reste actif jusqu&apos;à sa fin (sous réserve du
          droit de rétractation ci-dessous).
        </p>
      </section>
      <section>
        <h2>5. Droit de rétractation</h2>
        <p>
          Si tu es un consommateur (particulier), tu disposes en principe d&apos;un délai de 14 jours pour te rétracter.
        </p>
        <ul>
          <li>
            <strong>Diagnostic complet</strong> : il est livré immédiatement, à ta demande expresse. En validant le paiement, tu
            demandes son exécution immédiate et tu reconnais perdre ton droit de rétractation une fois le diagnostic livré
            (article L221-28 du Code de la consommation). La garantie « remboursé si on ne trouve rien » reste valable.
          </li>
          <li>
            <strong>Suivi</strong> : tu peux te rétracter dans les 14 jours suivant la souscription en écrivant à
            {contactEmail}. Le service ayant commencé à ta demande, le remboursement est diminué de la part déjà
            fournie (article L221-25 du Code de la consommation).
          </li>
        </ul>
        <p>Les clients professionnels ne bénéficient pas du droit de rétractation.</p>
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
